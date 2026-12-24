import * as service from './service.js';

export async function register(req, res) { res.status(201).json({ success: true, data: await service.register(req.validated, res) }); }
export async function login(req, res) { res.json({ success: true, data: await service.login(req.validated, res) }); }
export async function refresh(req, res) { res.json({ success: true, data: await service.refresh(req, res) }); }
export async function logout(req, res) { await service.logout(req, res); res.json({ success: true, data: { message: 'Logged out' } }); }
export async function me(req, res) { res.json({ success: true, data: await service.getProfile(req.userId) }); }
export async function profile(req, res) { res.json({ success: true, data: await service.updateProfile(req.userId, req.validated) }); }
