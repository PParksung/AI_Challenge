// 사용자 관련 타입
export interface User {
  user_id: number;
  username: string;
  email: string;
  display_name?: string;
  bio?: string;
  profile_image_url?: string;
}

// 감정 관련 타입
export interface EmotionLog {
  log_id: number;
  user_id: number;
  message_id: number;
  emotion: string;
  intensity_score: number;
  log_timestamp: string;
}

export interface EmotionAnalysis {
  emotion: string;
  intensity_score: number;
  explanation: string;
}

// 챗봇 관련 타입
export interface Conversation {
  conversation_id: number;
  user_id: number;
  created_at: string;
}

export interface Message {
  message_id: number;
  conversation_id: number;
  sender_id?: number;
  content: string;
  created_at: string;
  emotion?: string;
  intensity_score?: number;
}

// 챌린지 관련 타입
export interface Challenge {
  challenge_id: number;
  title: string;
  description: string;
  target_emotion?: string;
}

export interface UserChallenge {
  user_challenge_id: number;
  user_id: number;
  challenge_id: number;
  status: "assigned" | "in_progress" | "completed" | "failed";
  assigned_at: string;
  completed_at?: string;
  challenge?: Challenge;
}

// 리포트 관련 타입
export interface EmotionReport {
  report_id: number;
  user_id: number;
  report_period_start: string;
  report_period_end: string;
  summary_comment?: string;
  generated_at: string;
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// 캘린더 관련 타입
export interface CalendarEvent {
  event_id: number;
  user_id: number;
  title: string;
  event_type: "exam" | "class_free" | "holiday";
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  title: string;
  event_type: "exam" | "class_free" | "holiday";
  start_time: string;
  end_time: string;
}

export interface UpdateEventData {
  title?: string;
  event_type?: "exam" | "class_free" | "holiday";
  start_time?: string;
  end_time?: string;
}

// 감정 분석 데이터 타입
export interface EmotionAnalytics {
  period: {
    start: string;
    end: string;
    type: "weekly" | "monthly";
  };
  summary: {
    avg_emotion_intensity: string;
    most_frequent_emotion: string;
    challenge_completion_rate: number;
    group_activities: number;
  };
  emotion_distribution: Array<{
    emotion: string;
    count: number;
    percentage: number;
    avg_intensity: string;
    max_intensity: string;
    min_intensity: string;
  }>;
  daily_emotions: Array<{
    date: string;
    emotion: string;
    avg_intensity: string;
    count: number;
  }>;
  intensity_distribution: Array<{
    intensity_range: string;
    count: number;
  }>;
  challenge_stats: {
    total: number;
    completed: number;
    rate: number;
  };
}

export interface ChatResponse {
  user_message: {
    id: number;
    content: string;
    timestamp: string;
  };
  bot_response: {
    id: number;
    content: string;
    timestamp: string;
  };
  emotion_analysis: EmotionAnalysis;
}
