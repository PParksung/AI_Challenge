import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { reportAPI } from "../services/api";
import type { EmotionAnalytics } from "../types";
import { Card, CardHeader, CardContent } from "../components/common/Card";

const AnalyticsContainer = styled.div`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

const PeriodTabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
`;

const PeriodTab = styled.button<{ active: boolean }>`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background: ${(props) => (props.active ? "#667eea" : "#f1f5f9")};
  color: ${(props) => (props.active ? "white" : "#64748b")};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${(props) => (props.active ? "#5a67d8" : "#e2e8f0")};
  }
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const SummaryCard = styled(Card)`
  text-align: center;
  padding: 24px;
`;

const SummaryValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 8px;
`;

const SummaryLabel = styled.div`
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
`;

const SummaryIcon = styled.div`
  font-size: 24px;
  margin-bottom: 16px;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const DailyEmotionsCard = styled(Card)`
  height: fit-content;
`;

const DailyEmotionItem = styled.div`
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #e2e8f0;

  &:last-child {
    border-bottom: none;
  }
`;

const DateInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const DateText = styled.div`
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
`;

const EmotionText = styled.div`
  font-size: 14px;
  color: #64748b;
`;

const IntensityBar = styled.div<{ intensity: number }>`
  width: 120px;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  margin: 0 16px;
  overflow: hidden;
  position: relative;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: ${(props) => props.intensity * 10}%;
    background: linear-gradient(90deg, #667eea, #764ba2);
    border-radius: 4px;
  }
`;

const IntensityText = styled.div`
  font-size: 12px;
  color: #64748b;
  min-width: 40px;
  text-align: right;
`;

const ActivityInfo = styled.div`
  font-size: 12px;
  color: #64748b;
  min-width: 80px;
  text-align: right;
`;

const EmotionDistributionCard = styled(Card)`
  height: fit-content;
`;

const EmotionItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #e2e8f0;

  &:last-child {
    border-bottom: none;
  }
`;

const EmotionIcon = styled.div`
  font-size: 20px;
  margin-right: 12px;
  width: 24px;
  text-align: center;
`;

const EmotionDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const EmotionName = styled.div`
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
`;

const EmotionStats = styled.div`
  font-size: 12px;
  color: #64748b;
`;

const EmotionBar = styled.div<{ percentage: number }>`
  width: 60px;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  margin-left: 16px;
  overflow: hidden;
  position: relative;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: ${(props) => props.percentage}%;
    background: linear-gradient(90deg, #667eea, #764ba2);
    border-radius: 3px;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 18px;
  color: #64748b;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: #ef4444;
  font-size: 16px;
`;

const getEmotionIcon = (emotion: string) => {
  const icons: { [key: string]: string } = {
    happy: "😊",
    sad: "😢",
    angry: "😠",
    anxious: "😰",
    calm: "😌",
    excited: "🤩",
    tired: "😴",
    stressed: "😤",
    neutral: "😐",
    joyful: "😄",
    peaceful: "🧘",
    energetic: "💪",
    confused: "😵‍💫",
    lonely: "🥺",
    grateful: "🙏",
    frustrated: "😫",
    hopeful: "🤞",
    proud: "🫡",
  };
  return icons[emotion] || "😐";
};

const getRandomActivity = (intensity: number) => {
  const activities = [
    "운동",
    "명상",
    "독서",
    "음악 감상",
    "친구와 만남",
    "산책",
    "영화 감상",
    "게임",
    "공부",
    "요리",
    "그림 그리기",
    "일기 쓰기",
    "가족과 시간",
  ];

  // intensity는 0~1 범위, 이를 1~3개 활동으로 변환
  const activityCount = Math.ceil(intensity * 2) + 1;
  const selectedActivities = [];

  for (let i = 0; i < activityCount; i++) {
    const randomIndex = Math.floor(Math.random() * activities.length);
    selectedActivities.push(activities[randomIndex]);
  }

  return selectedActivities.slice(0, 2).join(", ");
};

// 날짜 포맷팅 함수 추가
const formatDateTime = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date
      .toLocaleString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
      .replace(/\. /g, "-")
      .replace(/\./g, ""); // "2024. 01. 15" → "2024-01-15"
  } catch {
    return dateString;
  }
};

const EmotionAnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<EmotionAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await reportAPI.getEmotionAnalytics(period);
      setAnalytics(response.data.data);
    } catch (err) {
      setError("감정 분석 데이터를 불러오는데 실패했습니다.");
      console.error("Analytics fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  if (loading) {
    return (
      <AnalyticsContainer>
        <LoadingSpinner>감정 분석 데이터를 불러오는 중...</LoadingSpinner>
      </AnalyticsContainer>
    );
  }

  if (error) {
    return (
      <AnalyticsContainer>
        <ErrorMessage>{error}</ErrorMessage>
      </AnalyticsContainer>
    );
  }

  if (!analytics) {
    return (
      <AnalyticsContainer>
        <ErrorMessage>데이터가 없습니다.</ErrorMessage>
      </AnalyticsContainer>
    );
  }

  return (
    <AnalyticsContainer>
      <h1 style={{ marginBottom: "24px", color: "#1e293b" }}>
        감정 분석 대시보드
      </h1>

      <PeriodTabs>
        <PeriodTab
          active={period === "weekly"}
          onClick={() => setPeriod("weekly")}
        >
          주간 분석
        </PeriodTab>
        <PeriodTab
          active={period === "monthly"}
          onClick={() => setPeriod("monthly")}
        >
          월간 분석
        </PeriodTab>
      </PeriodTabs>

      <SummaryGrid>
        <SummaryCard>
          <SummaryIcon>📊</SummaryIcon>
          <SummaryValue>
            {parseFloat(analytics.summary.avg_emotion_intensity).toFixed(2)}
          </SummaryValue>
          <SummaryLabel>평균 감정 강도 (0-1)</SummaryLabel>
        </SummaryCard>

        <SummaryCard>
          <SummaryIcon>
            {getEmotionIcon(analytics.summary.most_frequent_emotion)}
          </SummaryIcon>
          <SummaryValue>{analytics.summary.most_frequent_emotion}</SummaryValue>
          <SummaryLabel>가장 빈번한 감정</SummaryLabel>
        </SummaryCard>

        <SummaryCard>
          <SummaryIcon>🎯</SummaryIcon>
          <SummaryValue>
            {analytics.summary.challenge_completion_rate}%
          </SummaryValue>
          <SummaryLabel>챌린지 완료율</SummaryLabel>
        </SummaryCard>

        <SummaryCard>
          <SummaryIcon>👥</SummaryIcon>
          <SummaryValue>{analytics.summary.group_activities}회</SummaryValue>
          <SummaryLabel>그룹 활동</SummaryLabel>
        </SummaryCard>
      </SummaryGrid>

      <ContentGrid>
        <DailyEmotionsCard>
          <CardHeader>
            <h3>주간 감정 변화</h3>
          </CardHeader>
          <CardContent>
            {analytics.daily_emotions.map((day, index) => (
              <DailyEmotionItem key={index}>
                <DateInfo>
                  <DateText>{formatDateTime(day.date)}</DateText>
                  <EmotionText>
                    {getEmotionIcon(day.emotion)} {day.emotion}
                  </EmotionText>
                </DateInfo>

                <IntensityBar intensity={parseFloat(day.avg_intensity)} />

                <IntensityText>
                  {parseFloat(day.avg_intensity).toFixed(2)}
                </IntensityText>

                <ActivityInfo>
                  {(parseFloat(day.avg_intensity) * 100).toFixed(1)}%{" "}
                  {getRandomActivity(parseFloat(day.avg_intensity))}
                </ActivityInfo>
              </DailyEmotionItem>
            ))}
          </CardContent>
        </DailyEmotionsCard>

        <EmotionDistributionCard>
          <CardHeader>
            <h3>감정 분포</h3>
          </CardHeader>
          <CardContent>
            {analytics.emotion_distribution.map((item, index) => (
              <EmotionItem key={index}>
                <EmotionIcon>{getEmotionIcon(item.emotion)}</EmotionIcon>

                <EmotionDetails>
                  <EmotionName>{item.emotion}</EmotionName>
                  <EmotionStats>
                    {item.count}일 ({item.percentage}%), 평균{" "}
                    {item.avg_intensity}
                  </EmotionStats>
                </EmotionDetails>

                <EmotionBar percentage={item.percentage} />
              </EmotionItem>
            ))}
          </CardContent>
        </EmotionDistributionCard>
      </ContentGrid>
    </AnalyticsContainer>
  );
};

export default EmotionAnalyticsPage;
