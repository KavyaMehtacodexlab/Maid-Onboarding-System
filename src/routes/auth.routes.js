const express = require("express");
const router = express.Router();
const authController = require("../controller/auth.controller");

router.post("/register", authController.register);
router.post("/admin/login", authController.adminLogin);
router.post("/maid/login", authController.maidLogin);

module.exports = router;
