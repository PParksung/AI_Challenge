require("dotenv").config();

class OpenAIService {
  constructor() {
    this.client = null;
    this.isInitialized = false;
  }

  // OpenAI 클라이언트 초기화 (필요할 때만)
  initializeClient() {
    if (!this.isInitialized && process.env.OPENAI_API_KEY) {
      try {
        const OpenAI = require("openai");
        this.client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });
        this.isInitialized = true;
        console.log("OpenAI client initialized successfully");
      } catch (error) {
        console.warn("Failed to initialize OpenAI client:", error.message);
        this.isInitialized = false;
      }
    }
    return this.isInitialized;
  }

  // 감정 분석
  async analyzeEmotion(message) {
    console.log("🔍 감정 분석 시작:", message);

    if (!this.initializeClient()) {
      console.log("❌ OpenAI 클라이언트 초기화 실패");
      // OpenAI API 키가 없으면 기본 감정 분석 반환
      return {
        emotion: "neutral",
        intensity_score: 0.5,
        confidence: 0.8,
        reasoning: "OpenAI API 키가 설정되지 않아 기본 분석을 제공합니다.",
      };
    }

    try {
      console.log("🚀 OpenAI API 호출 시작...");
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini", // 더 나은 품질의 모델로 변경
        messages: [
          {
            role: "system",
            content: `당신은 사용자의 메시지를 분석하여 감정 상태를 정확하게 파악하는 전문가입니다.

다음 규칙을 따라 감정을 분석해주세요:
PANAS 척도 기반 감정분석 방법을 따라주세요.
1. **감정 카테고리**: happy(기쁨), sad(슬픔), angry(분노), anxious(불안), calm(평온), excited(흥분), tired(피곤), stressed(스트레스), neutral(중립), lonely(외로움), grateful(감사), frustrated(좌절), hopeful(희망), confused(혼란), proud(자랑스러움)

2. **감정 강도**: 0.0(매우 낮음) ~ 1.0(매우 높음)
   - 0.0-0.2: 매우 낮음
   - 0.3-0.4: 낮음  
   - 0.5: 중간
   - 0.6-0.7: 높음
   - 0.8-1.0: 매우 높음

3. **분석 기준**:
   - 단어 선택과 어조
   - 문장 구조와 길이
   - 이모티콘 사용
   - 반복되는 표현
   - 문맥과 상황

4. **응답 형식**: 반드시 다음 JSON 형식으로 제공
{
  "emotion": "감정카테고리",
  "intensity_score": 0.0-1.0,
  "confidence": 0.0-1.0,
  "reasoning": "감정 분석 근거 설명"
}`,
          },
          {
            role: "user",
            content: `다음 메시지의 감정을 분석해주세요: "${message}"`,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // 일관성 있는 분석을 위해 낮게 설정
        max_tokens: 200,
      });

      console.log(
        "✅ OpenAI API 응답 받음:",
        completion.choices[0].message.content
      );

      const response = JSON.parse(completion.choices[0].message.content);
      console.log("📝 파싱된 응답:", response);

      // 응답 검증 및 정규화
      const validatedResponse = {
        emotion: response.emotion || "neutral",
        intensity_score: Math.max(
          0,
          Math.min(1, parseFloat(response.intensity_score) || 0.5)
        ),
        confidence: Math.max(
          0,
          Math.min(1, parseFloat(response.confidence) || 0.7)
        ),
        reasoning: response.reasoning || "감정 분석 완료",
      };

      console.log("🎯 최종 감정 분석 결과:", validatedResponse);
      return validatedResponse;
    } catch (error) {
      console.error("❌ OpenAI API 오류:", error);
      // API 오류 시 기본 감정 분석 반환
      return {
        emotion: "neutral",
        intensity_score: 0.5,
        confidence: 0.6,
        reasoning: "API 오류로 인해 기본 분석을 제공합니다.",
      };
    }
  }

  // 챌린지 생성
  async generateChallenge(emotion, intensity) {
    if (!this.initializeClient()) {
      // OpenAI API 키가 없으면 기본 챌린지 반환
      return {
        title: "기본 챌린지",
        description: "OpenAI API 키가 설정되지 않아 기본 챌린지를 제공합니다.",
        difficulty: "medium",
        estimated_duration: "30분",
        category: "general",
      };
    }

    try {
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini", // 더 나은 품질의 모델로 변경
        messages: [
          {
            role: "system",
            content: `당신은 감정 상태에 맞는 맞춤형 챌린지를 생성하는 전문가입니다.

다음 규칙을 따라 챌린지를 생성해주세요:
AI가 생성하는 챌린지가 검증된 치료 기법인 인지행동치료(CBT)에 기반하도록 하여, 임상적 타당성과 효과성을 확보한다.
1. **구체적이고 실용적**: "운동하기"가 아닌 "하루 30분 걷기"처럼 구체적으로
2. **감정에 맞는 활동**: 슬픔 → 위로받는 활동, 스트레스 → 해소 활동
3. **실행 가능한 수준**: 너무 어렵거나 시간이 오래 걸리지 않게
4. **즉시 시작 가능**: 특별한 준비 없이 바로 시작할 수 있는 활동
5. **한국어로 작성**: 자연스러운 한국어 표현 사용

응답은 반드시 다음 JSON 형식으로 제공하세요:
{
  "title": "구체적인 챌린지 제목",
  "description": "챌린지에 대한 상세한 설명과 실행 방법"
}`,
          },
          {
            role: "user",
            content: `감정: ${emotion}, 강도: ${intensity}에 맞는 구체적이고 실용적인 다양한 챌린지를 생성해주세요. 
            `,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 300,
      });

      const response = JSON.parse(completion.choices[0].message.content);
      return response;
    } catch (error) {
      console.error("OpenAI API error:", error);
      // API 오류 시 기본 챌린지 반환
      return {
        title: "기본 챌린지",
        description: "API 오류로 인해 기본 챌린지를 제공합니다.",
        difficulty: "medium",
        estimated_duration: "30분",
        category: "general",
      };
    }
  }

  // 감정 요약 생성
  async generateEmotionSummary(emotionData) {
    if (!this.initializeClient()) {
      // OpenAI API 키가 없으면 기본 요약 반환
      return "OpenAI API 키가 설정되지 않아 기본 요약을 제공합니다.";
    }

    try {
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini", // 더 나은 품질의 모델로 변경
        messages: [
          {
            role: "system",
            content: `당신은 감정 데이터를 분석하여 핵심 인사이트를 제공하는 전문가입니다.

다음 규칙을 따라 요약을 생성해주세요:

1. **핵심 감정 패턴**: 가장 빈번한 감정과 변화 추이만 언급
2. **간결한 표현**: 2-3문장으로 핵심만 요약
3. **실용적 조언**: 구체적이고 실행 가능한 1-2개 제안
4. **긍정적 관점**: 문제점보다는 개선 가능성에 집중
5. **한국어 사용**: 자연스러운 한국어로 작성

응답은 다음 형식으로 제공하세요:
- 감정 패턴 요약 (1문장)
- 핵심 인사이트 (1문장)  
- 실용적 제안 (1-2문장)`,
          },
          {
            role: "user",
            content: `다음 감정 데이터를 분석하여 위 규칙에 따라 간결하게 요약해주세요: ${JSON.stringify(
              emotionData
            )}`,
          },
        ],
        temperature: 0.3, // 일관된 응답을 위해 낮은 temperature
        max_tokens: 150, // 간결한 응답을 위해 토큰 수 제한
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error("OpenAI API error:", error);
      // API 오류 시 기본 요약 반환
      return "API 오류로 인해 기본 요약을 제공합니다.";
    }
  }
}

module.exports = new OpenAIService();
