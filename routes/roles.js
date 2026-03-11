var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles');
let userModel = require('../schemas/users');

// GET all roles
router.get('/', async function (req, res, next) {
  try {
    let dataRoles = await roleModel.find({ isDeleted: false });
    res.send(dataRoles);
  } catch (error) {
    res.status(500).send(error);
  }
});

// GET role by ID
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// CREATE role (POST)
router.post('/', async function (req, res, next) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    });
    await newRole.save();
    res.send(newRole);
  } catch (error) {
    res.status(400).send(error);
  }
});

// UPDATE role (PUT)
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findByIdAndUpdate(
      id, req.body, { new: true }
    );
    res.send(result);
  } catch (error) {
    res.status(404).send(error);
  }
});

// SOFT DELETE role (DELETE)
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// GET users by role ID (/roles/:id/users)
router.get('/:id/users', async function (req, res, next) {
  try {
    let roleId = req.params.id;
    
    // Optional: check if role exists and isn't deleted
    let role = await roleModel.findById(roleId);
    if (!role || role.isDeleted) {
      return res.status(404).send({ message: "ROLE NOT FOUND OR DELETED" });
    }

    // Find users mapping to this role
    let users = await userModel.find({ role: roleId, isDeleted: false });
    res.send(users);
  } catch (error) {
    res.status(404).send({ message: "ERROR FINDING USERS BY ROLE" });
  }
});

module.exports = router;
