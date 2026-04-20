const usersService = require('./users.service');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await usersService.getAllUsers();
    res.json(users);
  } catch (err) { next(err); }
};

const createUser = async (req, res, next) => {
  try {
    const user = await usersService.createUser(req.body);
    req.auditEntityId = user.user_id;
    req.auditDescription = `Admin created user: ${user.name} (${user.email})`;
    res.status(201).json(user);
  } catch (err) { next(err); }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await usersService.updateUser(req.params.id, req.body);
    req.auditEntityId = user.user_id;
    req.auditDescription = `User ${user.name} updated`;
    res.json(user);
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await usersService.deleteUser(req.params.id);
    res.json({ message: `User ${user.name} deactivated`, user });
  } catch (err) { next(err); }
};

const getRoles = async (req, res, next) => {
  try {
    const roles = await usersService.getRoles();
    res.json(roles);
  } catch (err) { next(err); }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser, getRoles };
