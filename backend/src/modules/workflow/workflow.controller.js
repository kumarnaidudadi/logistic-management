const workflowService = require('./workflow.service');

const updateWorkflow = async (req, res, next) => {
  try {
    const result = await workflowService.updateWorkflow(req.body, req.user.userId);
    res.json(result);
  } catch (err) { next(err); }
};

const getWorkflowHistory = async (req, res, next) => {
  try {
    const history = await workflowService.getWorkflowHistory(req.params.orderId);
    res.json(history);
  } catch (err) { next(err); }
};

const getWorkflowStages = async (req, res, next) => {
  try {
    const stages = await workflowService.getWorkflowStages();
    res.json(stages);
  } catch (err) { next(err); }
};

module.exports = { updateWorkflow, getWorkflowHistory, getWorkflowStages };
