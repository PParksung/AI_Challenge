const { executeQuery } = require("../models");

class CalendarController {
  // ISO 문자열이 와도 MySQL DATETIME(YYYY-MM-DD HH:MM:SS)로 안전 변환
  static toMySQLDateTime(value) {
    if (typeof value !== "string") return value;
    // 이미 공백이 있는 표준 DATETIME이면 그대로 사용
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) {
      return value;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value; // 변환 불가 시 원본 유지
    const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const mi = pad(date.getMinutes());
    const ss = pad(date.getSeconds());
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  }
  // 사용자의 캘린더 이벤트 목록 조회
  async getUserEvents(req, res) {
    try {
      const { user_id } = req.user;
      const { year, month } = req.query;

      let query = `
        SELECT event_id, title, event_type, start_time, end_time
        FROM user_calendar_events 
        WHERE user_id = ?
      `;
      const params = [user_id];

      // 년도와 월이 지정된 경우 해당 기간의 이벤트만 조회
      if (year && month) {
        query += ` AND YEAR(start_time) = ? AND MONTH(start_time) = ?`;
        params.push(parseInt(year), parseInt(month));
      }

      query += ` ORDER BY start_time ASC`;

      const events = await executeQuery(query, params);

      res.json({
        success: true,
        message: "캘린더 이벤트를 성공적으로 가져왔습니다.",
        data: events,
      });
    } catch (error) {
      console.error("Error in getUserEvents:", error);
      res.status(500).json({
        success: false,
        message: "캘린더 이벤트를 가져오는 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 새로운 캘린더 이벤트 생성
  async createEvent(req, res) {
    try {
      const { user_id } = req.user;
      const { title, event_type, start_time, end_time } = req.body;

      if (!title || !event_type || !start_time || !end_time) {
        return res.status(400).json({
          success: false,
          message: "모든 필수 필드를 입력해주세요.",
        });
      }

      const result = await executeQuery(
        `INSERT INTO user_calendar_events (user_id, title, event_type, start_time, end_time)
         VALUES (?, ?, ?, ?, ?)`,
        [
          user_id,
          title,
          event_type,
          CalendarController.toMySQLDateTime(start_time),
          CalendarController.toMySQLDateTime(end_time),
        ]
      );

      const newEvent = await executeQuery(
        `SELECT * FROM user_calendar_events WHERE event_id = ?`,
        [result.insertId]
      );

      res.json({
        success: true,
        message: "캘린더 이벤트가 성공적으로 생성되었습니다.",
        data: newEvent[0],
      });
    } catch (error) {
      console.error("Error in createEvent:", error);
      res.status(500).json({
        success: false,
        message: "캘린더 이벤트 생성 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 캘린더 이벤트 수정
  async updateEvent(req, res) {
    try {
      const { user_id } = req.user;
      const { event_id } = req.params;
      const { title, event_type, start_time, end_time } = req.body;

      // 이벤트 소유자 확인
      const [existingEvent] = await executeQuery(
        `SELECT * FROM user_calendar_events WHERE event_id = ? AND user_id = ?`,
        [event_id, user_id]
      );

      if (!existingEvent) {
        return res.status(404).json({
          success: false,
          message: "이벤트를 찾을 수 없거나 수정 권한이 없습니다.",
        });
      }

      await executeQuery(
        `UPDATE user_calendar_events 
         SET title = ?, event_type = ?, start_time = ?, end_time = ?
         WHERE event_id = ? AND user_id = ?`,
        [
          title,
          event_type,
          CalendarController.toMySQLDateTime(start_time),
          CalendarController.toMySQLDateTime(end_time),
          event_id,
          user_id,
        ]
      );

      const updatedEvent = await executeQuery(
        `SELECT * FROM user_calendar_events WHERE event_id = ?`,
        [event_id]
      );

      res.json({
        success: true,
        message: "캘린더 이벤트가 성공적으로 수정되었습니다.",
        data: updatedEvent[0],
      });
    } catch (error) {
      console.error("Error in updateEvent:", error);
      res.status(500).json({
        success: false,
        message: "캘린더 이벤트 수정 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 캘린더 이벤트 삭제
  async deleteEvent(req, res) {
    try {
      const { user_id } = req.user;
      const { event_id } = req.params;

      // 이벤트 소유자 확인
      const [existingEvent] = await executeQuery(
        `SELECT * FROM user_calendar_events WHERE event_id = ? AND user_id = ?`,
        [event_id, user_id]
      );

      if (!existingEvent) {
        return res.status(404).json({
          success: false,
          message: "이벤트를 찾을 수 없거나 삭제 권한이 없습니다.",
        });
      }

      await executeQuery(
        `DELETE FROM user_calendar_events WHERE event_id = ? AND user_id = ?`,
        [event_id, user_id]
      );

      res.json({
        success: true,
        message: "캘린더 이벤트가 성공적으로 삭제되었습니다.",
      });
    } catch (error) {
      console.error("Error in deleteEvent:", error);
      res.status(500).json({
        success: false,
        message: "캘린더 이벤트 삭제 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 특정 날짜의 이벤트 조회
  async getEventsByDate(req, res) {
    try {
      const { user_id } = req.user;
      const { date } = req.params;

      const events = await executeQuery(
        `SELECT event_id, title, event_type, start_time, end_time
         FROM user_calendar_events 
         WHERE user_id = ? AND DATE(start_time) = ?
         ORDER BY start_time ASC`,
        [user_id, date]
      );

      res.json({
        success: true,
        message: "해당 날짜의 이벤트를 성공적으로 가져왔습니다.",
        data: events,
      });
    } catch (error) {
      console.error("Error in getEventsByDate:", error);
      res.status(500).json({
        success: false,
        message: "해당 날짜의 이벤트를 가져오는 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }
}

module.exports = new CalendarController();
