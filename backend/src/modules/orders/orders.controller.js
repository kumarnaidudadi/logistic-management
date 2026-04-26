const ordersService = require('./orders.service');

const getOrders = async (req, res, next) => {
  try {
    const orders = await ordersService.getOrders(req.query, req.user.roleName);
    res.json(orders);
  } catch (err) { next(err); }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await ordersService.getOrderById(req.params.id, req.user.roleName);
    res.json(order);
  } catch (err) { next(err); }
};

const createOrder = async (req, res, next) => {
  try {
    const order = await ordersService.createOrder(req.body, req.user.userId);
    res.status(201).json(order);
  } catch (err) { next(err); }
};

const updateOrder = async (req, res, next) => {
  try {
    const order = await ordersService.updateOrder(req.params.id, req.body, req.user.userId);
    res.json(order);
  } catch (err) { next(err); }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await ordersService.cancelOrder(req.params.id, req.user.userId);
    res.json(order);
  } catch (err) { next(err); }
};

const completeOrder = async (req, res, next) => {
  try {
    const order = await ordersService.completeOrder(req.params.id, req.user.userId);
    res.json(order);
  } catch (err) { next(err); }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrder, cancelOrder, completeOrder };
