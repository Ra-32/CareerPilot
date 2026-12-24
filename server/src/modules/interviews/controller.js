import * as service from './service.js';

export async function list(req, res) { res.json({ success: true, data: await service.list(req.userId, req.validated) }); }
export async function create(req, res) { res.status(201).json({ success: true, data: await service.create(req.userId, req.validated) }); }
export async function get(req, res) { res.json({ success: true, data: await service.get(req.userId, req.params.id) }); }
export async function update(req, res) { res.json({ success: true, data: await service.update(req.userId, req.params.id, req.validated) }); }
export async function remove(req, res) { await service.remove(req.userId, req.params.id); res.status(204).send(); }
