const dashboardService = require('./dashboard.service');

const getSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getSummary(req.user.roleName);
    res.json(data);
  } catch (err) { next(err); }
};

module.exports = { getSummary };
