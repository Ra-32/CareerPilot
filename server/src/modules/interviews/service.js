import { Interview } from '../../models/Interview.js';
import { Application } from '../../models/Application.js';
import { ApiError } from '../../middleware/errors.js';
import { assertId } from '../../utils/ids.js';

async function ownedApplication(userId, id) {
  const application = await Application.findOne({ _id: assertId(id), user: userId });
  if (!application) throw new ApiError(404, 'Application not found');
  return application;
}

export async function list(userId, query) {
  const filter = { user: userId };
  if (query.application) filter.application = assertId(query.application);
  if (query.upcoming === 'true') { filter.scheduledAt = { $gte: new Date() }; filter.outcome = 'Scheduled'; }
  return Interview.find(filter).sort({ scheduledAt: query.upcoming === 'true' ? 1 : -1 }).limit(query.limit).lean();
}

export async function create(userId, data) {
  const application = await ownedApplication(userId, data.application);
  return Interview.create({ ...data, user: userId, company: application.company, position: application.title });
}

export async function get(userId, id) {
  const item = await Interview.findOne({ _id: assertId(id), user: userId }).lean();
  if (!item) throw new ApiError(404, 'Interview not found');
  return item;
}

export async function update(userId, id, data) {
  if (data.application) {
    const application = await ownedApplication(userId, data.application);
    data = { ...data, company: application.company, position: application.title };
  }
  const item = await Interview.findOneAndUpdate({ _id: assertId(id), user: userId }, data, { new: true, runValidators: true });
  if (!item) throw new ApiError(404, 'Interview not found');
  return item;
}

export async function remove(userId, id) {
  const item = await Interview.findOneAndDelete({ _id: assertId(id), user: userId });
  if (!item) throw new ApiError(404, 'Interview not found');
}
