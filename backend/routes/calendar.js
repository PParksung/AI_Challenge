const express = require("express");
const router = express.Router();
const calendarController = require("../controllers/calendarController");
const authMiddleware = require("../middleware/auth");

// 모든 라우트에 인증 미들웨어 적용
router.use(authMiddleware);

// 사용자의 캘린더 이벤트 목록 조회 (년도/월별 필터링 가능)
router.get("/events", calendarController.getUserEvents);

// 특정 날짜의 이벤트 조회
router.get("/events/date/:date", calendarController.getEventsByDate);

// 새로운 캘린더 이벤트 생성
router.post("/events", calendarController.createEvent);

// 캘린더 이벤트 수정
router.put("/events/:event_id", calendarController.updateEvent);

// 캘린더 이벤트 삭제
router.delete("/events/:event_id", calendarController.deleteEvent);

module.exports = router;
