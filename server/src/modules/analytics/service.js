import mongoose from 'mongoose';
import { Application, STATUSES } from '../../models/Application.js';
import { Interview } from '../../models/Interview.js';

export async function overview(userId) {
  const user = new mongoose.Types.ObjectId(userId);
  const [total, statusRows, trendRows, upcoming, recent, interviewCount] = await Promise.all([
    Application.countDocuments({ user }),
    Application.aggregate([{ $match: { user } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $match: { user, appliedDate: { $ne: null } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$appliedDate' } }, count: { $sum: 1 } } }, { $sort: { _id: -1 } }, { $limit: 12 }, { $sort: { _id: 1 } }]),
    Interview.find({ user, scheduledAt: { $gte: new Date() }, outcome: 'Scheduled' }).sort({ scheduledAt: 1 }).limit(5).lean(),
    Application.find({ user }).sort({ updatedAt: -1 }).limit(5).lean(),
    Interview.countDocuments({ user })
  ]);
  const byStatus = Object.fromEntries(STATUSES.map(status => [status, 0]));
  for (const row of statusRows) byStatus[row._id] = row.count;
  return { total, byStatus, interviewCount, monthlyTrend: trendRows.map(row => ({ month: row._id, count: row.count })), upcoming, recent };
}
