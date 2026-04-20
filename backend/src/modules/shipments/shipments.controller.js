const shipmentsService = require('./shipments.service');

const getShipments = async (req, res, next) => {
  try {
    const shipments = await shipmentsService.getShipments(req.query);
    res.json(shipments);
  } catch (err) { next(err); }
};

const getShipmentById = async (req, res, next) => {
  try {
    const shipment = await shipmentsService.getShipmentById(req.params.id);
    res.json(shipment);
  } catch (err) { next(err); }
};

const createShipment = async (req, res, next) => {
  try {
    const shipment = await shipmentsService.createShipment(req.body, req.user.userId);
    res.status(201).json(shipment);
  } catch (err) { next(err); }
};

const updateShipment = async (req, res, next) => {
  try {
    const shipment = await shipmentsService.updateShipment(req.params.id, req.body, req.user.userId);
    res.json(shipment);
  } catch (err) { next(err); }
};

module.exports = { getShipments, getShipmentById, createShipment, updateShipment };
