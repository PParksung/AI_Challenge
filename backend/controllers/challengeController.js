const { executeQuery } = require("../models");

class ChallengeController {
  // 사용자 챌린지 목록 조회
  async getUserChallenges(req, res) {
    try {
      const { user_id } = req.user;
      const { status } = req.query;

      let query = `
        SELECT uc.*, c.title, c.description, c.target_emotion
        FROM user_challenges uc
        JOIN challenges c ON uc.challenge_id = c.challenge_id
        WHERE uc.user_id = ?
      `;

      const params = [user_id];

      if (status && status !== "all") {
        query += " AND uc.status = ?";
        params.push(status);
      }

      query += " ORDER BY uc.assigned_at DESC";

      const challenges = await executeQuery(query, params);

      // 데이터를 중첩 구조로 변환
      const formattedChallenges = challenges.map((challenge) => ({
        user_challenge_id: challenge.user_challenge_id,
        user_id: challenge.user_id,
        challenge_id: challenge.challenge_id,
        status: challenge.status,
        assigned_at: challenge.assigned_at,
        completed_at: challenge.completed_at,
        challenge: {
          title: challenge.title,
          description: challenge.description,
          target_emotion: challenge.target_emotion,
        },
      }));

      res.json({
        success: true,
        data: formattedChallenges,
      });
    } catch (error) {
      console.error("Get user challenges error:", error);
      res.status(500).json({
        success: false,
        message: "챌린지 조회에 실패했습니다.",
      });
    }
  }

  // 챌린지 상태 업데이트
  async updateChallengeStatus(req, res) {
    try {
      const { user_challenge_id } = req.params;
      const { status } = req.body;
      const { user_id } = req.user;

      // 권한 확인
      const challenge = await executeQuery(
        "SELECT * FROM user_challenges WHERE user_challenge_id = ? AND user_id = ?",
        [user_challenge_id, user_id]
      );

      if (challenge.length === 0) {
        return res.status(404).json({
          success: false,
          message: "챌린지를 찾을 수 없습니다.",
        });
      }

      // 파라미터 유효성 검사
      if (
        !status ||
        !["assigned", "in_progress", "completed", "failed"].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "유효하지 않은 상태값입니다.",
        });
      }

      console.log("Updating challenge status:", {
        user_challenge_id,
        status,
        user_id,
      });

      // 상태 업데이트
      let completedAt = null;
      if (status === "completed") {
        completedAt = new Date();
      }

      await executeQuery(
        "UPDATE user_challenges SET status = ?, completed_at = ? WHERE user_challenge_id = ?",
        [status, completedAt, user_challenge_id]
      );

      res.json({
        success: true,
        message: "챌린지 상태가 업데이트되었습니다.",
      });
    } catch (error) {
      console.error("Update challenge status error:", error);
      res.status(500).json({
        success: false,
        message: "상태 업데이트에 실패했습니다.",
      });
    }
  }

  // 챌린지 생성 및 할당 (AI 기반 추천)
  async generateAndAssignChallenge(req, res) {
    try {
      const { user_id } = req.user;
      const { emotion, intensity } = req.body;

      console.log(
        "Generating challenge for user:",
        user_id,
        "emotion:",
        emotion,
        "intensity:",
        intensity
      );

      // 1. 사용자의 최근 감정 상태 확인
      const recentEmotions = await executeQuery(
        `SELECT emotion, intensity_score, log_timestamp 
         FROM emotion_logs 
         WHERE user_id = ? 
         ORDER BY log_timestamp DESC 
         LIMIT 5`,
        [user_id]
      );

      // 2. AI를 사용하여 맞춤형 챌린지 생성
      let aiGeneratedChallenge;
      try {
        const openaiService = require("../services/openaiService");
        const aiResponse = await openaiService.generateChallenge(
          emotion || "general",
          intensity || 0.5
        );
        console.log("AI generated challenge:", aiResponse);

        // AI 응답을 안전하게 파싱
        if (aiResponse && typeof aiResponse === "string") {
          // 문자열 응답인 경우 JSON으로 파싱 시도
          try {
            const parsed = JSON.parse(aiResponse);
            aiGeneratedChallenge = {
              title: parsed.title || parsed.챌린지 || "맞춤형 챌린지",
              description:
                parsed.description ||
                parsed.설명 ||
                "AI가 추천하는 맞춤형 챌린지입니다.",
            };
          } catch (parseError) {
            // JSON 파싱 실패 시 기본값 사용
            aiGeneratedChallenge = {
              title: "맞춤형 챌린지",
              description: aiResponse || "AI가 추천하는 맞춤형 챌린지입니다.",
            };
          }
        } else if (aiResponse && typeof aiResponse === "object") {
          // 객체 응답인 경우
          aiGeneratedChallenge = {
            title: aiResponse.title || aiResponse.챌린지 || "맞춤형 챌린지",
            description:
              aiResponse.description ||
              aiResponse.설명 ||
              "AI가 추천하는 맞춤형 챌린지입니다.",
          };
        } else {
          // 응답이 없는 경우
          throw new Error("AI 응답이 올바르지 않습니다.");
        }
      } catch (aiError) {
        console.warn(
          "AI challenge generation failed, using fallback:",
          aiError.message
        );

        // OpenAI API 할당량 초과 또는 기타 오류 시 더 나은 fallback 챌린지 사용
        const fallbackChallenges = {
          happy: {
            title: "행복한 마음 나누기",
            description:
              "오늘 느낀 행복한 순간을 다른 사람과 나누어보세요. 작은 기쁨도 큰 기쁨이 될 수 있어요.",
          },
          sad: {
            title: "마음 정리하기",
            description:
              "조용한 시간을 가져 마음을 정리해보세요. 일기 쓰기나 명상도 좋은 방법이에요.",
          },
          angry: {
            title: "에너지 발산하기",
            description:
              "운동이나 산책으로 긴장을 풀어보세요. 신체 활동이 마음을 진정시키는 데 도움이 됩니다.",
          },
          anxious: {
            title: "깊은 호흡 연습",
            description:
              "10분간 깊은 호흡을 연습해보세요. 마음의 평화를 찾을 수 있어요.",
          },
          stressed: {
            title: "스트레스 해소하기",
            description:
              "따뜻한 차를 마시며 마음을 진정시켜보세요. 작은 휴식이 큰 도움이 됩니다.",
          },
          lonely: {
            title: "연결 만들기",
            description:
              "친구나 가족에게 연락해보세요. 작은 대화가 외로움을 달랠 수 있어요.",
          },
          excited: {
            title: "에너지 활용하기",
            description:
              "흥분된 에너지를 창의적인 활동에 활용해보세요. 새로운 경험을 시도해보세요.",
          },
          tired: {
            title: "충분한 휴식",
            description:
              "오늘은 충분히 쉬어보세요. 좋은 수면과 휴식이 내일을 위한 에너지가 됩니다.",
          },
          general: {
            title: "오늘 하루 돌아보기",
            description:
              "오늘 하루를 돌아보며 감사한 일들을 정리해보세요. 작은 감사함이 큰 행복을 만들어요.",
          },
        };

        // 감정에 맞는 fallback 챌린지 선택
        const emotionKey =
          emotion && fallbackChallenges[emotion] ? emotion : "general";
        aiGeneratedChallenge = fallbackChallenges[emotionKey];

        console.log(
          "Using fallback challenge for emotion:",
          emotionKey,
          aiGeneratedChallenge
        );
      }

      // 3. AI 생성 챌린지를 데이터베이스에 저장
      const challengeResult = await executeQuery(
        `INSERT INTO challenges (title, description, target_emotion) 
         VALUES (?, ?, ?)`,
        [
          aiGeneratedChallenge.title,
          aiGeneratedChallenge.description,
          emotion || "general",
        ]
      );

      const newChallengeId = challengeResult.insertId;

      // 4. 사용자에게 챌린지 할당
      await executeQuery(
        `INSERT INTO user_challenges (user_id, challenge_id, status, assigned_at) 
         VALUES (?, ?, ?, NOW())`,
        [user_id, newChallengeId, "assigned"]
      );

      // 5. 할당된 챌린지 정보 조회
      const assignedChallenge = await executeQuery(
        `SELECT c.*, uc.user_challenge_id, uc.status, uc.assigned_at
         FROM challenges c
         JOIN user_challenges uc ON c.challenge_id = uc.challenge_id
         WHERE uc.user_challenge_id = LAST_INSERT_ID()`,
        []
      );

      if (assignedChallenge.length === 0) {
        throw new Error("챌린지 할당 후 조회 실패");
      }

      const challenge = assignedChallenge[0];

      console.log("Challenge assigned successfully:", challenge);

      res.json({
        success: true,
        message: "AI가 추천한 맞춤형 챌린지가 생성되었습니다!",
        data: {
          challenge: {
            challenge_id: challenge.challenge_id,
            title: challenge.title,
            description: challenge.description,
            target_emotion: challenge.target_emotion,
          },
          user_challenge: {
            user_challenge_id: challenge.user_challenge_id,
            status: challenge.status,
            assigned_at: challenge.assigned_at,
          },
        },
      });
    } catch (error) {
      console.error("Generate and assign challenge error:", error);
      res.status(500).json({
        success: false,
        message: "챌린지 생성 및 할당에 실패했습니다.",
        error: error.message,
      });
    }
  }

  // 추천 챌린지
  async getRecommendedChallenges(req, res) {
    try {
      const { emotion } = req.query;
      const { user_id } = req.user;

      let query = `
        SELECT c.*, 
               COUNT(uc.user_challenge_id) as completion_count,
               AVG(CASE WHEN uc.status = 'completed' THEN 1 ELSE 0 END) as success_rate
        FROM challenges c
        LEFT JOIN user_challenges uc ON c.challenge_id = uc.challenge_id
        WHERE 1=1
      `;

      const params = [];

      if (emotion) {
        query += " AND c.target_emotion = ?";
        params.push(emotion);
      }

      query +=
        " GROUP BY c.challenge_id ORDER BY success_rate DESC, completion_count DESC LIMIT 10";

      const challenges = await executeQuery(query, params);

      res.json({
        success: true,
        challenges,
      });
    } catch (error) {
      console.error("Get recommended challenges error:", error);
      res.status(500).json({
        success: false,
        message: "추천 챌린지 조회에 실패했습니다.",
      });
    }
  }
}

module.exports = new ChallengeController();
