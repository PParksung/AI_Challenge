const express = require("express");
const router = express.Router();
const userController = require("../controllers/userControllers");
const authMiddleware = require("../middleware/auth");

// 공개 라우트 (인증 불필요)
router.post("/register", userController.register);
router.post("/login", userController.login);

// 보호된 라우트 (인증 필요)
router.get("/profile", authMiddleware, userController.getProfile);

module.exports = router;
