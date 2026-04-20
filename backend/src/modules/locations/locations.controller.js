const svc = require('./locations.service');

const getAll = async (req, res, next) => {
  try { res.json(await svc.getAll()); } catch (err) { next(err); }
};
const create = async (req, res, next) => {
  try { res.status(201).json(await svc.create(req.body)); } catch (err) { next(err); }
};
const update = async (req, res, next) => {
  try { res.json(await svc.update(req.params.id, req.body)); } catch (err) { next(err); }
};
const remove = async (req, res, next) => {
  try { res.json(await svc.remove(req.params.id)); } catch (err) { next(err); }
};

module.exports = { getAll, create, update, remove };
