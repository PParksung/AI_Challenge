import React, { useState, useEffect } from "react";
import styled from "styled-components";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/common/Card";
import { Button } from "../components/common/Button";
import { reportAPI } from "../services/api";
import type { EmotionReport } from "../types";

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
`;

const ReportGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 24px;
`;

const ReportCard = styled(Card)`
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const ReportPeriod = styled.div`
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 12px;
`;

const SummaryText = styled.p`
  color: #4a4a4a;
  line-height: 1.6;
  margin: 0;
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
  justify-content: center;
  align-items: center;
  padding: 60px;
  color: #dc3545;
  font-size: 16px;
`;

const EmptyContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px;
  color: #6c757d;
  text-align: center;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 16px 0;
  color: #4a4a4a;
`;

const EmptyDescription = styled.p`
  margin: 0 0 24px 0;
  color: #6c757d;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

// 리포트 상세 모달 스타일
const ReportModal = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${({ isOpen }) => (isOpen ? "flex" : "none")};
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled(Card)`
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e1e5e9;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    color: #1a1a1a;
    background: #f8f9fa;
  }
`;

const ReportDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const DetailSection = styled.div`
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
`;

const SectionTitle = styled.h3`
  margin: 0 0 12px 0;
  color: #1a1a1a;
  font-size: 18px;
  font-weight: 600;
`;

const DetailText = styled.p`
  margin: 0;
  color: #4a4a4a;
  line-height: 1.6;
`;

const ReportStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-top: 16px;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e1e5e9;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<EmotionReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // 모달 관련 상태
  const [showModal, setShowModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<EmotionReport | null>(
    null
  );

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await reportAPI.getUserReports();

      console.log("Reports API response:", response); // 디버깅용

      if (response.data.success) {
        setReports(response.data.data || []);
      } else {
        setError("리포트 목록을 가져오는데 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
      setError("리포트 목록을 가져오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const generateWeeklyReport = async () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);

    try {
      setIsGenerating(true);
      setError(null);

      const response = await reportAPI.generateWeeklyReport();

      console.log("Generate report response:", response); // 디버깅용

      if (response.data.success) {
        // 새로 생성된 리포트를 목록에 추가
        fetchReports();
      } else {
        setError("리포트 생성에 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to generate report:", error);
      setError("리포트 생성에 실패했습니다.");
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // 모달 관련 함수들
  const openReportModal = (report: EmotionReport) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const closeReportModal = () => {
    setShowModal(false);
    setSelectedReport(null);
  };

  const formatDateTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <PageTitle>감정 리포트</PageTitle>
        <LoadingContainer>리포트를 불러오는 중...</LoadingContainer>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <HeaderSection>
        <PageTitle>감정 리포트</PageTitle>
        <Button
          variant="primary"
          onClick={generateWeeklyReport}
          disabled={isGenerating}
        >
          {isGenerating ? "생성 중..." : "주간 리포트 생성"}
        </Button>
      </HeaderSection>

      {error && (
        <ErrorContainer>
          {error}
          <Button
            variant="secondary"
            onClick={fetchReports}
            style={{ marginLeft: "16px" }}
          >
            다시 시도
          </Button>
        </ErrorContainer>
      )}

      {!error && reports.length === 0 && (
        <EmptyContainer>
          <EmptyTitle>아직 리포트가 없습니다</EmptyTitle>
          <EmptyDescription>
            주간 리포트를 생성하여 당신의 감정 상태를 분석해보세요.
          </EmptyDescription>
          <Button variant="primary" onClick={generateWeeklyReport}>
            첫 번째 리포트 생성하기
          </Button>
        </EmptyContainer>
      )}

      {!error && reports.length > 0 && (
        <ReportGrid>
          {reports.map((report) => (
            <ReportCard
              key={report.report_id}
              onClick={() => openReportModal(report)}
            >
              <CardHeader>
                <CardTitle>감정 리포트</CardTitle>
                <ReportPeriod>
                  {formatDate(report.report_period_start)} ~{" "}
                  {formatDate(report.report_period_end)}
                </ReportPeriod>
              </CardHeader>

              <CardContent>
                {report.summary_comment ? (
                  <SummaryText>{report.summary_comment}</SummaryText>
                ) : (
                  <SummaryText>아직 분석된 내용이 없습니다.</SummaryText>
                )}
              </CardContent>
            </ReportCard>
          ))}
        </ReportGrid>
      )}

      {/* 리포트 상세 모달 */}
      <ReportModal isOpen={showModal}>
        <ModalContent>
          <ModalHeader>
            <h2>감정 리포트 상세</h2>
            <CloseButton onClick={closeReportModal}>×</CloseButton>
          </ModalHeader>

          {selectedReport && (
            <ReportDetails>
              <DetailSection>
                <SectionTitle>📅 리포트 기간</SectionTitle>
                <DetailText>
                  {formatDate(selectedReport.report_period_start)} ~{" "}
                  {formatDate(selectedReport.report_period_end)}
                </DetailText>
              </DetailSection>

              <DetailSection>
                <SectionTitle>📊 감정 분석 요약</SectionTitle>
                <DetailText>
                  {selectedReport.summary_comment ||
                    "아직 분석된 내용이 없습니다."}
                </DetailText>
              </DetailSection>

              <DetailSection>
                <SectionTitle>📈 리포트 통계</SectionTitle>
                <ReportStats>
                  <StatItem>
                    <StatValue>
                      {formatDate(selectedReport.report_period_start)}
                    </StatValue>
                    <StatLabel>시작일</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatValue>
                      {formatDate(selectedReport.report_period_end)}
                    </StatValue>
                    <StatLabel>종료일</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatValue>
                      {formatDateTime(selectedReport.generated_at)}
                    </StatValue>
                    <StatLabel>생성일시</StatLabel>
                  </StatItem>
                </ReportStats>
              </DetailSection>
            </ReportDetails>
          )}
        </ModalContent>
      </ReportModal>
    </PageContainer>
  );
};
