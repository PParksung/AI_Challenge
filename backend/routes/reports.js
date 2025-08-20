const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middleware/auth");

router.use(authMiddleware);

router.get("/user", reportController.getUserReports);
router.post("/generate", reportController.generateWeeklyReport);
router.get("/analytics", reportController.getEmotionAnalytics);

module.exports = router;
