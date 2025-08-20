const { executeQuery } = require("../models");

class ReportController {
  // 주간 감정 리포트 생성
  async generateWeeklyReport(req, res) {
    try {
      const { user_id } = req.user;

      // req.body가 undefined인 경우 기본값 설정
      if (!req.body) {
        req.body = {};
      }

      let { start_date, end_date } = req.body;

      // 기본값 설정: 현재 날짜 기준으로 주간 리포트
      if (!start_date || !end_date) {
        const now = new Date();
        const end = new Date(now);
        const start = new Date(now);
        start.setDate(now.getDate() - 7);

        start_date = start.toISOString().split("T")[0];
        end_date = end.toISOString().split("T")[0];
      }

      // 1. 기간 내 감정 데이터 조회
      const emotionData = await executeQuery(
        `SELECT el.emotion, el.intensity_score, el.log_timestamp
         FROM emotion_logs el
         WHERE el.user_id = ? 
         AND DATE(el.log_timestamp) BETWEEN ? AND ?
         ORDER BY el.log_timestamp ASC`,
        [user_id, start_date, end_date]
      );

      if (emotionData.length === 0) {
        return res.json({
          success: true,
          message: "해당 기간에 감정 데이터가 없습니다.",
          data: null,
        });
      }

      // 2. 감정 통계 계산
      const emotionStats = ReportController.calculateEmotionStats(emotionData);

      // 3. OpenAI를 활용한 상세 요약 코멘트 생성
      let summaryComment;
      try {
        summaryComment = await ReportController.generateOpenAISummary(
          emotionData,
          emotionStats,
          start_date,
          end_date
        );
      } catch (error) {
        console.error(
          "OpenAI summary generation failed, using fallback:",
          error
        );
        // OpenAI 실패 시 기본 요약 사용
        summaryComment = ReportController.generateSimpleSummary(emotionStats);
      }

      // 4. 리포트 저장
      const report = await executeQuery(
        "INSERT INTO emotion_reports (user_id, report_period_start, report_period_end, summary_comment) VALUES (?, ?, ?, ?)",
        [user_id, start_date, end_date, summaryComment]
      );

      res.json({
        success: true,
        data: {
          report_id: report.insertId,
          report_period_start: start_date,
          report_period_end: end_date,
          summary_comment: summaryComment,
          generated_at: new Date(),
        },
      });
    } catch (error) {
      console.error("Generate weekly report error:", error);
      res.status(500).json({
        success: false,
        message: "리포트 생성에 실패했습니다.",
        error: error.message,
      });
    }
  }

  // 감정 통계 계산
  static calculateEmotionStats(emotionData) {
    const stats = {};

    emotionData.forEach((log) => {
      if (!stats[log.emotion]) {
        stats[log.emotion] = {
          count: 0,
          total_intensity: 0,
          avg_intensity: 0,
        };
      }

      stats[log.emotion].count++;
      stats[log.emotion].total_intensity += parseFloat(
        log.intensity_score || 0
      );
    });

    // 평균 강도 계산
    Object.keys(stats).forEach((emotion) => {
      stats[emotion].avg_intensity = (
        stats[emotion].total_intensity / stats[emotion].count
      ).toFixed(3);
    });

    return stats;
  }

  // 간단한 요약 생성 (OpenAI 없이)
  static generateSimpleSummary(emotionStats) {
    const emotions = Object.keys(emotionStats);
    if (emotions.length === 0) return "감정 데이터가 없습니다.";

    const dominantEmotion = emotions.reduce((a, b) =>
      emotionStats[a].count > emotionStats[b].count ? a : b
    );

    const totalLogs = emotions.reduce(
      (sum, emotion) => sum + emotionStats[emotion].count,
      0
    );
    const avgIntensity =
      emotions.reduce(
        (sum, emotion) => sum + parseFloat(emotionStats[emotion].avg_intensity),
        0
      ) / emotions.length;

    return `이번 주에는 총 ${totalLogs}개의 감정 로그가 기록되었습니다. 주요 감정은 '${dominantEmotion}'이며, 평균 강도는 ${avgIntensity}입니다.`;
  }

  // OpenAI를 활용한 상세한 감정 리포트 요약 생성
  static async generateOpenAISummary(
    emotionData,
    emotionStats,
    startDate,
    endDate
  ) {
    try {
      const openai = require("openai");
      const client = new openai({
        apiKey: process.env.OPENAI_API_KEY,
      });

      // 감정 데이터를 분석하기 쉬운 형태로 정리
      const emotionSummary = Object.keys(emotionStats)
        .map((emotion) => {
          const stats = emotionStats[emotion];
          return `${emotion}: ${stats.count}회 (평균 강도: ${stats.avg_intensity})`;
        })
        .join(", ");

      // 감정 변화 패턴 분석
      const emotionChanges = emotionData
        .map((log) => {
          let dateStr = "날짜 없음";
          if (log.log_timestamp) {
            // Date 객체인 경우
            if (log.log_timestamp instanceof Date) {
              dateStr = log.log_timestamp.toISOString().split("T")[0];
            }
            // 문자열인 경우
            else if (typeof log.log_timestamp === "string") {
              dateStr = log.log_timestamp.split("T")[0];
            }
            // MySQL Date 객체인 경우
            else if (log.log_timestamp.toISOString) {
              dateStr = log.log_timestamp.toISOString().split("T")[0];
            }
          }
          return `${dateStr}: ${log.emotion} (강도: ${log.intensity_score})`;
        })
        .slice(-10); // 최근 10개만

      const prompt = `
다음은 ${startDate}부터 ${endDate}까지의 감정 데이터 분석 결과입니다:

**감정 통계 요약:**
${emotionSummary}

**최근 감정 변화 패턴:**
${emotionChanges.join("\n")}

**분석 요청사항:**
이 기간 동안의 감정 상태를 종합적으로 분석해주세요
주요 감정 패턴과 변화 추이를 설명해주세요
감정 강도 변화에 따른 인사이트를 제공해주세요
정서 건강을 위한 구체적인 조언을 2-3가지 제시해주세요
다음 주에 주의해야 할 감정 상태나 개선 방향을 제안해주세요

답변은 한국어로, 친근하고 이해하기 쉽게 작성해주세요. 400자 이하로 줄글형식으로 작성해주세요.
`;

      const completion = await client.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "당신은 전문적인 감정 분석가입니다. 사용자의 감정 데이터를 분석하여 인사이트 있는 리포트를 작성하고, 실용적인 조언을 제공하세요.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error("OpenAI API error in generateOpenAISummary:", error);
      throw error; // 상위에서 fallback 처리하도록 에러 전파
    }
  }

  // 사용자 리포트 목록 조회
  async getUserReports(req, res) {
    try {
      const { user_id } = req.user;
      const limit = parseInt(req.query.limit) || 10;

      console.log("Getting reports for user:", user_id);
      console.log("Limit:", limit);

      // LIMIT을 직접 SQL에 포함시켜 매개변수 문제 해결
      const reports = await executeQuery(
        `SELECT * FROM emotion_reports 
         WHERE user_id = ? 
         ORDER BY generated_at DESC 
         LIMIT ${limit}`,
        [user_id]
      );

      console.log("Reports found:", reports.length);

      res.json({
        success: true,
        data: reports,
      });
    } catch (error) {
      console.error("Get user reports error:", error);
      res.status(500).json({
        success: false,
        message: "리포트 조회에 실패했습니다.",
        error: error.message,
      });
    }
  }

  // 감정 분석 대시보드 데이터 조회
  async getEmotionAnalytics(req, res) {
    try {
      const { user_id } = req.user;
      const { period = "weekly" } = req.query; // weekly, monthly

      let startDate, endDate;
      const now = new Date();

      if (period === "weekly") {
        // 이번 주 (월요일 ~ 일요일)
        const dayOfWeek = now.getDay();
        const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        startDate = new Date(now);
        startDate.setDate(now.getDate() - mondayOffset);
        startDate.setHours(0, 0, 0, 0);

        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
      } else {
        // 이번 달
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
          23,
          59,
          59,
          999
        );
      }

      // 1. 감정 통계
      const emotionStats = await executeQuery(
        `SELECT 
          emotion,
          COUNT(*) as count,
          AVG(intensity_score) as avg_intensity,
          MAX(intensity_score) as max_intensity,
          MIN(intensity_score) as min_intensity
         FROM emotion_logs 
         WHERE user_id = ? 
         AND log_timestamp BETWEEN ? AND ?
         GROUP BY emotion
         ORDER BY count DESC`,
        [user_id, startDate, endDate]
      );

      // 2. 일별 감정 변화
      const dailyEmotions = await executeQuery(
        `SELECT 
          DATE(log_timestamp) as date,
          emotion,
          AVG(intensity_score) as avg_intensity,
          COUNT(*) as count
         FROM emotion_logs 
         WHERE user_id = ? 
         AND log_timestamp BETWEEN ? AND ?
         GROUP BY DATE(log_timestamp), emotion
         ORDER BY date ASC`,
        [user_id, startDate, endDate]
      );

      // 3. 감정 강도 분포
      const intensityDistribution = await executeQuery(
        `SELECT 
          CASE 
            WHEN intensity_score >= 0.8 THEN '매우 높음 (8-10)'
            WHEN intensity_score >= 0.6 THEN '높음 (6-7)'
            WHEN intensity_score >= 0.4 THEN '보통 (4-5)'
            WHEN intensity_score >= 0.2 THEN '낮음 (2-3)'
            ELSE '매우 낮음 (0-1)'
          END as intensity_range,
          COUNT(*) as count
         FROM emotion_logs 
         WHERE user_id = ? 
         AND log_timestamp BETWEEN ? AND ?
         GROUP BY intensity_range
         ORDER BY MIN(intensity_score)`,
        [user_id, startDate, endDate]
      );

      // 4. 챌린지 완료율
      const challengeStats = await executeQuery(
        `SELECT 
          COUNT(*) as total_challenges,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_challenges
         FROM user_challenges 
         WHERE user_id = ? 
         AND assigned_at BETWEEN ? AND ?`,
        [user_id, startDate, endDate]
      );

      // 5. 그룹 활동 횟수
      const groupActivity = await executeQuery(
        `SELECT COUNT(*) as group_count
         FROM group_members gm
         JOIN \`groups\` g ON gm.group_id = g.group_id
         WHERE gm.user_id = ? 
         AND gm.joined_at BETWEEN ? AND ?`,
        [user_id, startDate, endDate]
      );

      // 6. 평균 감정 강도
      const avgIntensity = await executeQuery(
        `SELECT AVG(intensity_score) as avg_intensity
         FROM emotion_logs 
         WHERE user_id = ? 
         AND log_timestamp BETWEEN ? AND ?`,
        [user_id, startDate, endDate]
      );

      // 데이터 정리
      const analytics = {
        period: {
          start: startDate.toISOString().split("T")[0],
          end: endDate.toISOString().split("T")[0],
          type: period,
        },
        summary: {
          avg_emotion_intensity: parseFloat(
            avgIntensity[0]?.avg_intensity || 0
          ).toFixed(1),
          most_frequent_emotion: emotionStats[0]?.emotion || "없음",
          challenge_completion_rate:
            challengeStats[0]?.total_challenges > 0
              ? Math.round(
                  (challengeStats[0].completed_challenges /
                    challengeStats[0].total_challenges) *
                    100
                )
              : 0,
          group_activities: groupActivity[0]?.group_count || 0,
        },
        emotion_distribution: emotionStats.map((stat) => ({
          emotion: stat.emotion,
          count: stat.count,
          percentage: 0, // 아래에서 계산
          avg_intensity: parseFloat(stat.avg_intensity).toFixed(1),
          max_intensity: parseFloat(stat.max_intensity).toFixed(1),
          min_intensity: parseFloat(stat.min_intensity).toFixed(1),
        })),
        daily_emotions: dailyEmotions.map((day) => ({
          date: day.date,
          emotion: day.emotion,
          avg_intensity: parseFloat(day.avg_intensity).toFixed(1),
          count: day.count,
        })),
        intensity_distribution: intensityDistribution,
        challenge_stats: {
          total: challengeStats[0]?.total_challenges || 0,
          completed: challengeStats[0]?.completed_challenges || 0,
          rate:
            challengeStats[0]?.total_challenges > 0
              ? Math.round(
                  (challengeStats[0].completed_challenges /
                    challengeStats[0].total_challenges) *
                    100
                )
              : 0,
        },
      };

      // 백분율 계산
      const totalEmotions = analytics.emotion_distribution.reduce(
        (sum, item) => sum + item.count,
        0
      );
      analytics.emotion_distribution.forEach((item) => {
        item.percentage =
          totalEmotions > 0
            ? Math.round((item.count / totalEmotions) * 100)
            : 0;
      });

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      console.error("Get emotion analytics error:", error);
      res.status(500).json({
        success: false,
        message: "감정 분석 데이터 조회에 실패했습니다.",
        error: error.message,
      });
    }
  }

  // 특정 리포트 상세 조회
  async getReportDetail(req, res) {
    try {
      const { report_id } = req.params;
      const { user_id } = req.user;

      const report = await executeQuery(
        `SELECT * FROM emotion_reports 
         WHERE report_id = ? AND user_id = ?`,
        [report_id, user_id]
      );

      if (report.length === 0) {
        return res.status(404).json({
          success: false,
          message: "리포트를 찾을 수 없습니다.",
        });
      }

      res.json({
        success: true,
        data: report[0],
      });
    } catch (error) {
      console.error("Get report detail error:", error);
      res.status(500).json({
        success: false,
        message: "리포트 상세 조회에 실패했습니다.",
        error: error.message,
      });
    }
  }
}

module.exports = new ReportController();
