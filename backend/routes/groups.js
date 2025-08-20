const express = require("express");
const router = express.Router();
const GroupController = require("../controllers/groupController");
const authMiddleware = require("../middleware/auth");

const groupController = new GroupController();

// 그룹 관련 라우트
router.get(
  "/",
  authMiddleware,
  groupController.getGroups.bind(groupController)
);
router.post(
  "/",
  authMiddleware,
  groupController.createGroup.bind(groupController)
);
router.get(
  "/:id",
  authMiddleware,
  groupController.getGroupDetail.bind(groupController)
);
router.post(
  "/:id/join",
  authMiddleware,
  groupController.joinGroup.bind(groupController)
);
router.delete(
  "/:id/leave",
  authMiddleware,
  groupController.leaveGroup.bind(groupController)
);
router.get(
  "/recommended",
  authMiddleware,
  groupController.getRecommendedGroups.bind(groupController)
);

module.exports = router;
