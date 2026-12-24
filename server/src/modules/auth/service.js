import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { User } from '../../models/User.js';
import { RefreshSession } from '../../models/RefreshSession.js';
import { ApiError } from '../../middleware/errors.js';

const refreshAgeMs = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict', path: '/api/v1/auth' };
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const publicUser = user => ({ id: String(user._id), name: user.name, email: user.email });

async function issueTokens(user, res) {
  const tokenId = crypto.randomUUID();
  const refresh = jwt.sign({ type: 'refresh' }, env.JWT_REFRESH_SECRET, { algorithm: 'HS256', subject: String(user._id), jwtid: tokenId, expiresIn: '7d' });
  await RefreshSession.create({ user: user._id, tokenId, tokenHash: hash(refresh), expiresAt: new Date(Date.now() + refreshAgeMs) });
  res.cookie('cp_refresh', refresh, { ...cookieOptions, maxAge: refreshAgeMs });
  const accessToken = jwt.sign({ type: 'access' }, env.JWT_ACCESS_SECRET, { algorithm: 'HS256', subject: String(user._id), expiresIn: '15m' });
  return { user: publicUser(user), accessToken };
}

export async function register(data, res) {
  const email = data.email.toLowerCase();
  if (await User.exists({ email })) throw new ApiError(409, 'Email is already registered');
  const user = await User.create({ name: data.name, email, passwordHash: await argon2.hash(data.password, { type: argon2.argon2id }) });
  return issueTokens(user, res);
}

export async function login(data, res) {
  const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await argon2.verify(user.passwordHash, data.password))) throw new ApiError(401, 'Invalid email or password');
  return issueTokens(user, res);
}

export async function refresh(req, res) {
  const token = req.cookies.cp_refresh;
  if (!token) throw new ApiError(401, 'Session expired');
  let payload;
  try { payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] }); }
  catch { res.clearCookie('cp_refresh', cookieOptions); throw new ApiError(401, 'Session expired'); }
  if (payload.type !== 'refresh' || !payload.jti) throw new ApiError(401, 'Invalid session');
  const session = await RefreshSession.findOne({ tokenId: payload.jti, user: payload.sub });
  if (!session || session.tokenHash !== hash(token)) {
    await RefreshSession.deleteMany({ user: payload.sub });
    res.clearCookie('cp_refresh', cookieOptions);
    throw new ApiError(401, 'Session expired');
  }
  await session.deleteOne();
  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'Session expired');
  return issueTokens(user, res);
}

export async function logout(req, res) {
  const token = req.cookies.cp_refresh;
  if (token) {
    try {
      const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'], ignoreExpiration: true });
      await RefreshSession.deleteOne({ tokenId: payload.jti });
    } catch { /* Clear the cookie even when its token is invalid. */ }
  }
  res.clearCookie('cp_refresh', cookieOptions);
}

export async function getProfile(id) {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return publicUser(user);
}

export async function updateProfile(id, data) {
  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'User not found');
  return publicUser(user);
}
