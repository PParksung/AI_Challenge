const { executeQuery, executeTransaction } = require("../models");
const openaiService = require("../services/openaiService");

class ChatController {
  // 새로운 대화 시작
  async startConversation(req, res) {
    try {
      const { user_id } = req.user;

      const result = await executeQuery(
        "INSERT INTO conversations (user_id) VALUES (?)",
        [user_id]
      );

      res.json({
        success: true,
        conversation_id: result.insertId,
        message: "새로운 대화가 시작되었습니다.",
      });
    } catch (error) {
      console.error("Start conversation error:", error);
      res
        .status(500)
        .json({ success: false, message: "대화 시작에 실패했습니다." });
    }
  }

  // 메시지 전송 및 감정 분석
  async sendMessage(req, res) {
    try {
      const { conversation_id, content } = req.body;
      const { user_id } = req.user;

      // 1. 사용자 메시지 저장
      const userMessage = await executeQuery(
        "INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)",
        [conversation_id, user_id, content]
      );

      // 2. GPT로 감정 분석
      const emotionAnalysis = await openaiService.analyzeEmotion(content);

      // 3. 감정 로그 저장 (undefined 값 방지)
      const emotion = emotionAnalysis.emotion || "neutral";
      const intensity = emotionAnalysis.intensity_score || 0.5;

      await executeQuery(
        "INSERT INTO emotion_logs (user_id, message_id, emotion, intensity_score) VALUES (?, ?, ?, ?)",
        [user_id, userMessage.insertId, emotion, intensity]
      );

      // 4. GPT 응답 생성
      const gptResponse = await ChatController.generateGPTResponse(
        content,
        emotionAnalysis
      );

      // 5. GPT 응답 저장
      const botMessage = await executeQuery(
        "INSERT INTO messages (conversation_id, content) VALUES (?, ?)",
        [conversation_id, gptResponse]
      );

      res.json({
        success: true,
        user_message: {
          id: userMessage.insertId,
          content,
          timestamp: new Date(),
        },
        bot_response: {
          id: botMessage.insertId,
          content: gptResponse,
          timestamp: new Date(),
        },
        emotion_analysis: emotionAnalysis,
      });
    } catch (error) {
      console.error("Send message error:", error);
      res
        .status(500)
        .json({ success: false, message: "메시지 전송에 실패했습니다." });
    }
  }

  // GPT 응답 생성
  static async generateGPTResponse(userMessage, emotionAnalysis) {
    const prompt = `
사용자 메시지: "${userMessage}"
감정 분석 결과: ${emotionAnalysis.emotion} (강도: ${emotionAnalysis.intensity_score})

이 감정 상태에 맞는 따뜻하고 공감적인 응답을 해주세요. 
감정을 인정하고, 필요시 조언이나 격려를 제공하되, 
너무 길지 않게 2-3문장으로 답변해주세요.
한국어로 답변해주세요.
`;

    try {
      // OpenAI API 사용
      const openai = require("openai");
      const client = new openai({
        apiKey: process.env.OPENAI_API_KEY,
      });

      const completion = await client.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "당신은 따뜻하고 공감적인 감정 상담사입니다. 사용자의 감정을 인정하고 적절한 조언을 제공하세요.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error("OpenAI API error in generateGPTResponse:", error);

      // OpenAI API 오류 시 fallback 응답
      const fallbackResponses = [
        "말씀해주신 내용을 잘 들었습니다. 감정 상태를 파악하고 따뜻한 응답을 드리려고 하는데, 현재 AI 서비스에 일시적인 문제가 있어 기본 응답을 드립니다. 언제든지 다시 말씀해 주세요! 😊",
        "안녕하세요! 말씀해주신 내용을 잘 들었습니다. 현재 AI 서비스에 일시적인 문제가 있어 기본 응답을 드립니다. 잠시 후 다시 시도해보세요! 🌟",
        "감정 상태를 파악하고 따뜻한 응답을 드리려고 하는데, 현재 AI 서비스에 일시적인 문제가 있어 기본 응답을 드립니다. 잠시 후 다시 말씀해 주세요! 💙",
      ];

      const randomIndex = Math.floor(Math.random() * fallbackResponses.length);
      return fallbackResponses[randomIndex];
    }
  }

  // 대화 기록 조회
  async getConversationHistory(req, res) {
    try {
      const { conversation_id } = req.params;
      const { user_id } = req.user;

      // 대화방 소유자 확인
      const conversation = await executeQuery(
        "SELECT * FROM conversations WHERE conversation_id = ? AND user_id = ?",
        [conversation_id, user_id]
      );

      if (conversation.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "대화방을 찾을 수 없습니다." });
      }

      // 메시지 기록 조회
      const messages = await executeQuery(
        `SELECT m.*, el.emotion, el.intensity_score 
         FROM messages m 
         LEFT JOIN emotion_logs el ON m.message_id = el.message_id 
         WHERE m.conversation_id = ? 
         ORDER BY m.created_at ASC`,
        [conversation_id]
      );

      res.json({
        success: true,
        conversation_id,
        messages,
      });
    } catch (error) {
      console.error("Get conversation history error:", error);
      res
        .status(500)
        .json({ success: false, message: "대화 기록 조회에 실패했습니다." });
    }
  }
}

module.exports = new ChatController();
