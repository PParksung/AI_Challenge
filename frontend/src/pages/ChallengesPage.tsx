import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuth } from "../contexts/AuthContext";
import { challengeAPI } from "../services/api";
import { Card, CardHeader, CardContent } from "../components/common/Card";
import { Button } from "../components/common/Button";
import type { UserChallenge } from "../types";

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
`;

const ChallengeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
`;

const ChallengeCard = styled(Card)<{ status: string }>`
  border-left: 4px solid
    ${({ status }) => {
      switch (status) {
        case "completed":
          return "#28a745";
        case "in_progress":
          return "#ffc107";
        case "failed":
          return "#dc3545";
        default:
          return "#6c757d";
      }
    }};
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;

  background: ${({ status }) => {
    switch (status) {
      case "completed":
        return "#d4edda";
      case "in_progress":
        return "#fff3cd";
      case "failed":
        return "#f8d7da";
      default:
        return "#e2e3e5";
    }
  }};

  color: ${({ status }) => {
    switch (status) {
      case "completed":
        return "#155724";
      case "in_progress":
        return "#856404";
      case "failed":
        return "#721c24";
      default:
        return "#6c757d";
    }
  }};
`;

const ChallengeTitle = styled.h3`
  margin: 0 0 12px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
`;

const ChallengeDescription = styled.p`
  margin: 0 0 16px 0;
  color: #6c757d;
  line-height: 1.5;
`;

const ChallengeDate = styled.span`
  font-size: 14px;
  color: #adb5bd;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const FilterTabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
`;

const FilterTab = styled.button<{ active: boolean }>`
  padding: 8px 16px;
  border: none;
  border-radius: 20px;
  background: ${({ active }) => (active ? "#667eea" : "#f8f9fa")};
  color: ${({ active }) => (active ? "white" : "#6c757d")};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ active }) => (active ? "#5a6fd8" : "#e9ecef")};
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px;
  color: #6c757d;
  font-size: 16px;
`;

const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 40px;
  text-align: center;
`;

const ErrorMessage = styled.p`
  color: #e74c3c;
  margin-bottom: 20px;
  font-size: 16px;
`;

const EmptyContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px;
  text-align: center;
  color: #6c757d;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 16px 0;
  color: #4a4a4a;
`;

const EmptyDescription = styled.p`
  margin: 0 0 24px 0;
  color: #6c757d;
`;

export const ChallengesPage: React.FC = () => {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<UserChallenge[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchChallenges();
    }
  }, [filter, user]);

  // challenges 상태 변화 추적
  useEffect(() => {
    console.log("Challenges state changed:", {
      length: challenges.length,
      challenges: challenges,
    });
  }, [challenges]);

  const fetchChallenges = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log(
        "Fetching challenges for user:",
        user?.user_id,
        "filter:",
        filter
      );

      const response = await challengeAPI.getUserChallenges(
        filter === "all" ? undefined : filter
      );

      console.log("Challenges API response:", response); // 디버깅용
      console.log("Response data structure:", {
        success: response.data.success,
        hasData: !!response.data.data,
        dataLength: response.data.data?.length,
        dataType: typeof response.data.data,
        fullResponse: response.data,
      });

      if (response.data.success) {
        const challengesData = response.data.data || [];
        console.log("Setting challenges to state:", challengesData);
        setChallenges(challengesData);
        console.log(
          "Challenges state updated, current length:",
          challengesData.length
        );
      } else {
        setError("챌린지 목록을 가져오는데 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to fetch challenges:", error);
      setError("챌린지 목록을 가져오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateChallengeStatus = async (
    userChallengeId: number,
    status: string
  ) => {
    try {
      // 파라미터 유효성 검사
      if (!userChallengeId || !status) {
        console.error("Invalid parameters:", { userChallengeId, status });
        setError("잘못된 파라미터입니다.");
        return;
      }

      const validStatuses = ["assigned", "in_progress", "completed", "failed"];
      if (!validStatuses.includes(status)) {
        console.error("Invalid status:", status);
        setError("유효하지 않은 상태값입니다.");
        return;
      }

      console.log("Updating challenge status:", { userChallengeId, status });

      // 로컬 상태를 먼저 업데이트하여 즉시 UI 반영
      setChallenges((prevChallenges) =>
        prevChallenges.map((challenge) =>
          challenge.user_challenge_id === userChallengeId
            ? {
                ...challenge,
                status: status as
                  | "assigned"
                  | "in_progress"
                  | "completed"
                  | "failed",
              }
            : challenge
        )
      );

      const response = await challengeAPI.updateChallengeStatus(
        userChallengeId,
        status
      );

      if (response.data.success) {
        console.log("Challenge status updated successfully");
        // 성공 시에는 이미 로컬 상태가 업데이트되었으므로 추가 새로고침 불필요
        // 실패 시에만 원래 상태로 되돌리기
      } else {
        console.error("API update failed, reverting local state");
        // API 실패 시 로컬 상태를 원래대로 되돌리기
        fetchChallenges();
        setError("챌린지 상태 업데이트에 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to update challenge status:", error);
      // 오류 발생 시 로컬 상태를 원래대로 되돌리기
      fetchChallenges();
      setError("챌린지 상태 업데이트에 실패했습니다.");
    }
  };

  const generateNewChallenge = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // 사용자의 현재 감정 상태를 파악 (임시로 기본값 사용)
      // TODO: 실제로는 챗봇 대화나 감정 로그에서 현재 감정 상태를 가져와야 함
      const currentEmotion = "general"; // 기본값
      const currentIntensity = 0.5; // 기본값

      console.log(
        "Requesting challenge for emotion:",
        currentEmotion,
        "intensity:",
        currentIntensity
      );

      const response = await challengeAPI.generateChallenge({
        emotion: currentEmotion,
        intensity: currentIntensity,
      });

      console.log("Generate challenge response:", response); // 디버깅용

      if (response.data.success) {
        // AI 생성 챌린지 응답 구조에 맞게 수정
        const responseData = response.data.data;
        console.log("New AI-generated challenge response:", responseData);

        // 성공 메시지 표시
        alert("🎯 AI가 추천한 맞춤형 챌린지가 생성되었습니다!");

        // 성공 시 목록 새로고침 (약간의 지연 후)
        setTimeout(() => {
          console.log("Refreshing challenges list...");
          fetchChallenges();
        }, 500);
      } else {
        setError("새 챌린지 생성에 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to generate new challenge:", error);
      setError("새 챌린지 생성에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "assigned":
        return "할당됨";
      case "in_progress":
        return "진행중";
      case "completed":
        return "완료";
      case "failed":
        return "실패";
      default:
        return status;
    }
  };

  const filteredChallenges =
    filter === "all"
      ? challenges
      : challenges.filter((challenge) => challenge.status === filter);

  // 로딩 상태
  if (isLoading) {
    return (
      <PageContainer>
        <PageTitle>내 챌린지</PageTitle>
        <LoadingContainer>챌린지를 불러오는 중...</LoadingContainer>
      </PageContainer>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <PageContainer>
        <PageTitle>내 챌린지</PageTitle>
        <ErrorContainer>
          <ErrorMessage>{error}</ErrorMessage>
          <Button onClick={fetchChallenges}>다시 시도</Button>
        </ErrorContainer>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <HeaderSection>
        <PageTitle>내 챌린지</PageTitle>
        <Button
          variant="primary"
          onClick={generateNewChallenge}
          disabled={isLoading}
        >
          새 챌린지 받기
        </Button>
      </HeaderSection>

      <FilterTabs>
        <FilterTab active={filter === "all"} onClick={() => setFilter("all")}>
          전체 ({challenges.length})
        </FilterTab>
        <FilterTab
          active={filter === "assigned"}
          onClick={() => setFilter("assigned")}
        >
          할당됨 ({challenges.filter((c) => c.status === "assigned").length})
        </FilterTab>
        <FilterTab
          active={filter === "in_progress"}
          onClick={() => setFilter("in_progress")}
        >
          진행중 ({challenges.filter((c) => c.status === "in_progress").length})
        </FilterTab>
        <FilterTab
          active={filter === "completed"}
          onClick={() => setFilter("completed")}
        >
          완료 ({challenges.filter((c) => c.status === "completed").length})
        </FilterTab>
        <FilterTab
          active={filter === "failed"}
          onClick={() => setFilter("failed")}
        >
          실패 ({challenges.filter((c) => c.status === "failed").length})
        </FilterTab>
      </FilterTabs>

      {filteredChallenges.length === 0 ? (
        <EmptyContainer>
          <EmptyTitle>아직 할당된 챌린지가 없습니다</EmptyTitle>
          <EmptyDescription>새 챌린지를 받아서 도전해보세요!</EmptyDescription>
          <Button onClick={generateNewChallenge}>첫 번째 챌린지 받기</Button>
        </EmptyContainer>
      ) : (
        <ChallengeGrid>
          {filteredChallenges.map((userChallenge) => (
            <ChallengeCard
              key={userChallenge.user_challenge_id}
              status={userChallenge.status}
            >
              <CardHeader>
                <StatusBadge status={userChallenge.status}>
                  {getStatusText(userChallenge.status)}
                </StatusBadge>
                <ChallengeDate>
                  {new Date(userChallenge.assigned_at).toLocaleDateString()}
                </ChallengeDate>
              </CardHeader>

              <CardContent>
                <ChallengeTitle>
                  {userChallenge.challenge?.title || "제목 없음"}
                </ChallengeTitle>
                <ChallengeDescription>
                  {userChallenge.challenge?.description || "설명 없음"}
                </ChallengeDescription>

                <ActionButtons>
                  {userChallenge.status === "assigned" && (
                    <Button
                      size="small"
                      onClick={() =>
                        updateChallengeStatus(
                          userChallenge.user_challenge_id,
                          "in_progress"
                        )
                      }
                    >
                      시작하기
                    </Button>
                  )}

                  {userChallenge.status === "in_progress" && (
                    <>
                      <Button
                        size="small"
                        variant="primary"
                        onClick={() =>
                          updateChallengeStatus(
                            userChallenge.user_challenge_id,
                            "completed"
                          )
                        }
                      >
                        완료
                      </Button>
                      <Button
                        size="small"
                        variant="outline"
                        onClick={() =>
                          updateChallengeStatus(
                            userChallenge.user_challenge_id,
                            "failed"
                          )
                        }
                      >
                        포기
                      </Button>
                    </>
                  )}
                </ActionButtons>
              </CardContent>
            </ChallengeCard>
          ))}
        </ChallengeGrid>
      )}
    </PageContainer>
  );
};
