const financeService = require('./finance.service');

const getInvoices = async (req, res, next) => {
  try { res.json(await financeService.getInvoices(req.query)); } catch (err) { next(err); }
};
const getInvoiceById = async (req, res, next) => {
  try { res.json(await financeService.getInvoiceById(req.params.id)); } catch (err) { next(err); }
};
const createInvoice = async (req, res, next) => {
  try { res.status(201).json(await financeService.createInvoice(req.body, req.user.userId)); } catch (err) { next(err); }
};
const updateInvoice = async (req, res, next) => {
  try { res.json(await financeService.updateInvoice(req.params.id, req.body, req.user.userId)); } catch (err) { next(err); }
};
const getPayments = async (req, res, next) => {
  try { res.json(await financeService.getPayments(req.query)); } catch (err) { next(err); }
};
const createPayment = async (req, res, next) => {
  try { res.status(201).json(await financeService.createPayment(req.body, req.user.userId)); } catch (err) { next(err); }
};

module.exports = { getInvoices, getInvoiceById, createInvoice, updateInvoice, getPayments, createPayment };
