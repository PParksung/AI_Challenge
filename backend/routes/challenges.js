const express = require("express");
const router = express.Router();
const challengeController = require("../controllers/challengeController");
const authMiddleware = require("../middleware/auth");

router.use(authMiddleware);

// 챌린지 생성 및 할당
router.post("/generate", challengeController.generateAndAssignChallenge);

// 사용자 챌린지 목록
router.get("/user", challengeController.getUserChallenges);

// 챌린지 상태 업데이트
router.put(
  "/:user_challenge_id/status",
  challengeController.updateChallengeStatus
);

// 추천 챌린지
router.get("/recommended", challengeController.getRecommendedChallenges);

module.exports = router;
