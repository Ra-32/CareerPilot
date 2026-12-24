import { Application } from '../../models/Application.js';
import { Interview } from '../../models/Interview.js';
import { ApiError } from '../../middleware/errors.js';
import { assertId } from '../../utils/ids.js';

export async function list(userId, query) {
  const filter = { user: userId };
  if (query.status) filter.status = query.status;
  if (query.search) {
    const safe = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ company: { $regex: safe, $options: 'i' } }, { title: { $regex: safe, $options: 'i' } }];
  }
  const total = await Application.countDocuments(filter);
  const items = await Application.find(filter).sort({ [query.sort]: query.order === 'asc' ? 1 : -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean();
  return { items, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } };
}

export async function create(userId, data) { return Application.create({ ...data, user: userId }); }

export async function get(userId, id) {
  const item = await Application.findOne({ _id: assertId(id), user: userId }).lean();
  if (!item) throw new ApiError(404, 'Application not found');
  return item;
}

export async function update(userId, id, data) {
  const existing = await Application.findOne({ _id: assertId(id), user: userId });
  if (!existing) throw new ApiError(404, 'Application not found');
  const min = data.salaryMin === undefined ? existing.salaryMin : data.salaryMin;
  const max = data.salaryMax === undefined ? existing.salaryMax : data.salaryMax;
  if (min != null && max != null && max < min) throw new ApiError(400, 'Maximum salary must be at least minimum salary');
  const item = await Application.findOneAndUpdate({ _id: existing._id, user: userId }, data, { new: true, runValidators: true });
  if (!item) throw new ApiError(404, 'Application not found');
  if (data.company !== undefined || data.title !== undefined) {
    await Interview.updateMany({ user: userId, application: item._id }, { $set: { company: item.company, position: item.title } });
  }
  return item;
}

export async function remove(userId, id) {
  const item = await Application.findOneAndDelete({ _id: assertId(id), user: userId });
  if (!item) throw new ApiError(404, 'Application not found');
  await Interview.deleteMany({ user: userId, application: item._id });
}
