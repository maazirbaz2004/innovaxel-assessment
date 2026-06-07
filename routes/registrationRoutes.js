const express = require("express");
const router = express.Router();
const registrationController = require("../controllers/registrationController");
router.post("/", registrationController.registerUser);
router.delete("/", registrationController.cancelRegistration);
module.exports = router;