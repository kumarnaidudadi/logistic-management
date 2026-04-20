const reportsService = require('./reports.service');

const exportOrdersExcel = async (req, res, next) => {
  try { await reportsService.exportOrdersExcel(res); } catch (err) { next(err); }
};
const exportOrdersPDF = async (req, res, next) => {
  try { await reportsService.exportOrdersPDF(res); } catch (err) { next(err); }
};
const exportFinanceExcel = async (req, res, next) => {
  try { await reportsService.exportFinanceExcel(res); } catch (err) { next(err); }
};

module.exports = { exportOrdersExcel, exportOrdersPDF, exportFinanceExcel };
