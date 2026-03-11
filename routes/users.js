var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users');

// GET all users
router.get('/', async function(req, res, next) {
  try {
    let dataUsers = await userModel.find({ isDeleted: false });
    res.send(dataUsers);
  } catch (error) {
    res.status(500).send(error);
  }
});

// GET user by ID
router.get('/:id', async function(req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// CREATE user (POST)
router.post('/', async function(req, res, next) {
  try {
    let newUser = new userModel(req.body);
    await newUser.save();
    res.send(newUser);
  } catch (error) {
    res.status(400).send(error);
  }
});

// UPDATE user (PUT)
router.put('/:id', async function(req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findByIdAndUpdate(
      id, req.body, { new: true }
    );
    res.send(result);
  } catch (error) {
    res.status(404).send(error);
  }
});

// SOFT DELETE user (DELETE)
router.delete('/:id', async function(req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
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

// ENABLE user (POST /enable)
router.post('/enable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    let user = await userModel.findOne({ email: email, username: username, isDeleted: false });
    
    if (!user) {
      return res.status(404).send({ message: "USER NOT FOUND OR INVALID INFO" });
    }
    
    user.status = true;
    await user.save();
    res.send({ message: "User status enabled", user: user });
  } catch (error) {
    res.status(500).send(error);
  }
});

// DISABLE user (POST /disable)
router.post('/disable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    let user = await userModel.findOne({ email: email, username: username, isDeleted: false });
    
    if (!user) {
      return res.status(404).send({ message: "USER NOT FOUND OR INVALID INFO" });
    }
    
    user.status = false;
    await user.save();
    res.send({ message: "User status disabled", user: user });
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;
