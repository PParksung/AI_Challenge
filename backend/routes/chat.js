const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const authMiddleware = require("../middleware/auth");

// 모든 라우트에 인증 미들웨어 적용
router.use(authMiddleware);

// 대화 시작
router.post("/start", chatController.startConversation);

// 메시지 전송
router.post("/send", chatController.sendMessage);

// 대화 기록 조회
router.get(
  "/conversation/:conversation_id",
  chatController.getConversationHistory
);

module.exports = router;
