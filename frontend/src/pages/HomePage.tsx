import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { Button } from "../components/common/Button";
import { FeatureCard } from "../components/common/Card";

const HomeContainer = styled.div`
  min-height: 100vh;
  background: var(--white);
  position: relative;
  overflow: hidden;

  /* CNU 앱 스타일의 장식적 배경 */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(
        circle at 20% 20%,
        var(--light-blue) 0%,
        transparent 50%
      ),
      radial-gradient(
        circle at 80% 30%,
        var(--light-purple) 0%,
        transparent 50%
      ),
      radial-gradient(circle at 40% 80%, var(--light-pink) 0%, transparent 50%);
    opacity: 0.05;
    z-index: -1;
  }
`;

const HeroSection = styled.section`
  padding: var(--spacing-3xl) var(--spacing-lg);
  text-align: center;
  position: relative;
  max-width: 1200px;
  margin: 0 auto;

  /* CNU 앱 스타일의 장식 요소들 */
  .decoration-circle-1 {
    position: absolute;
    top: 10%;
    left: 10%;
    width: 120px;
    height: 120px;
    background: var(--light-blue);
    border-radius: 50%;
    opacity: 0.1;
    z-index: -1;
  }

  .decoration-circle-2 {
    position: absolute;
    top: 20%;
    right: 15%;
    width: 80px;
    height: 80px;
    background: var(--light-purple);
    border-radius: 50%;
    opacity: 0.1;
    z-index: -1;
  }

  .decoration-dots {
    position: absolute;
    bottom: 20%;
    left: 20%;
    width: 100px;
    height: 60px;
    background-image: radial-gradient(
      circle,
      var(--light-pink) 2px,
      transparent 2px
    );
    background-size: 20px 20px;
    opacity: 0.2;
    z-index: -1;
  }
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: var(--spacing-lg);
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  color: var(--gray-600);
  margin-bottom: var(--spacing-xl);
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const HeroButtons = styled.div`
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: var(--spacing-3xl);
`;

const FeaturesSection = styled.section`
  padding: var(--spacing-3xl) var(--spacing-lg);
  max-width: 1200px;
  margin: 0 auto;
`;

const SectionTitle = styled.h2`
  text-align: center;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: var(--spacing-2xl);
  background: var(--gradient-secondary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-3xl);
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: var(--spacing-lg);
  display: block;
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: var(--spacing-md);
  color: var(--black);
`;

const FeatureDescription = styled.p`
  color: var(--gray-600);
  line-height: 1.6;
  margin-bottom: var(--spacing-lg);
`;

const NavigationSection = styled.section`
  padding: var(--spacing-3xl) var(--spacing-lg);
  background: var(--gray-50);
  position: relative;
  overflow: hidden;

  /* CNU 앱 스타일의 장식적 배경 */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(
        circle at 80% 80%,
        var(--light-blue) 0%,
        transparent 50%
      ),
      radial-gradient(
        circle at 20% 60%,
        var(--light-purple) 0%,
        transparent 50%
      );
    opacity: 0.03;
    z-index: -1;
  }
`;

const NavigationGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--spacing-lg);
  max-width: 1200px;
  margin: 0 auto;
`;

const NavigationCard = styled(Link)`
  display: block;
  background: var(--white);
  border-radius: var(--radius-lg);
  padding: var(--spacing-xl);
  text-decoration: none;
  color: inherit;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--gray-200);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  /* CNU 앱 스타일의 상단 그라데이션 바 */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: var(--gradient-primary);
    transform: scaleX(0);
    transition: transform 0.3s ease;
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: var(--light-blue);

    &::before {
      transform: scaleX(1);
    }
  }

  /* 장식적 배경 요소 */
  &::after {
    content: "";
    position: absolute;
    top: var(--spacing-md);
    right: var(--spacing-md);
    width: 40px;
    height: 40px;
    background: var(--light-blue);
    border-radius: 50%;
    opacity: 0.1;
    z-index: -1;
  }
`;

const NavigationIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: var(--spacing-md);
  display: block;
`;

const NavigationTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
  color: var(--black);
`;

const NavigationDescription = styled.p`
  color: var(--gray-600);
  font-size: 0.9rem;
  line-height: 1.5;
`;

export const HomePage: React.FC = () => {
  return (
    <HomeContainer>
      <HeroSection>
        {/* CNU 앱 스타일의 장식 요소들 */}
        <div className="decoration-circle-1"></div>
        <div className="decoration-circle-2"></div>
        <div className="decoration-dots"></div>

        <HeroTitle>
          <img
            src="/충대로고.svg"
            alt="충남대학교 로고"
            style={{
              width: "64px",
              height: "64px",
              marginRight: "var(--spacing-md)",
            }}
          />
          감정케어 서비스
        </HeroTitle>
        <HeroSubtitle>
          AI가 분석하는 당신의 감정 상태와 맞춤형 케어를 제공합니다. 챗봇과
          대화하며 감정을 기록하고, 개인화된 챌린지로 건강한 마음을
          만들어보세요.
        </HeroSubtitle>

        <HeroButtons>
          <Button variant="primary" size="large" as={Link} to="/login">
            시작하기
          </Button>
          <Button variant="outline" size="large" as={Link} to="/register">
            회원가입
          </Button>
        </HeroButtons>
      </HeroSection>

      <FeaturesSection>
        <SectionTitle>주요 기능</SectionTitle>

        <FeaturesGrid>
          <FeatureCard>
            <FeatureIcon>🤖</FeatureIcon>
            <FeatureTitle>AI 감정 챗봇</FeatureTitle>
            <FeatureDescription>
              자연스러운 대화를 통해 감정 상태를 분석하고 기록합니다. 따뜻하고
              공감적인 AI 상담사가 당신의 이야기를 들어드립니다.
            </FeatureDescription>
            <Link to="/chat">
              <Button variant="primary" size="small">
                챗봇 시작하기
              </Button>
            </Link>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📊</FeatureIcon>
            <FeatureTitle>감정 분석 대시보드</FeatureTitle>
            <FeatureDescription>
              AI가 분석한 감정 패턴과 인사이트를 제공합니다. 주간/월간 리포트로
              감정 변화를 추적하고 건강한 마음가짐을 유지하세요.
            </FeatureDescription>
            <Link to="/analytics">
              <Button variant="primary" size="small">
                감정 분석 보기
              </Button>
            </Link>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🎯</FeatureIcon>
            <FeatureTitle>셀프케어 챌린지</FeatureTitle>
            <FeatureDescription>
              AI가 추천하는 맞춤형 챌린지로 감정 상태를 개선하세요. 단계별 목표
              달성을 통해 성취감을 느껴보세요.
            </FeatureDescription>
            <Link to="/challenges">
              <Button variant="primary" size="small">
                챌린지 시작하기
              </Button>
            </Link>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>👥</FeatureIcon>
            <FeatureTitle>감정 기반 그룹 매칭</FeatureTitle>
            <FeatureDescription>
              비슷한 감정 상태의 사용자들과 그룹을 형성하여 서로를 이해하고
              지원하는 커뮤니티를 만들어보세요.
            </FeatureDescription>
            <Link to="/groups">
              <Button variant="primary" size="small">
                그룹 찾기
              </Button>
            </Link>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📅</FeatureIcon>
            <FeatureTitle>학사 캘린더</FeatureTitle>
            <FeatureDescription>
              시험, 과제, 휴일 등 학사 일정을 관리하고 챌린지 일정과 연동하여
              체계적인 생활을 도와드립니다.
            </FeatureDescription>
            <Link to="/calendar">
              <Button variant="primary" size="small">
                캘린더 보기
              </Button>
            </Link>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📈</FeatureIcon>
            <FeatureTitle>감정 리포트</FeatureTitle>
            <FeatureDescription>
              주간/월간 감정 상태를 분석한 리포트를 제공합니다. AI가 작성한
              인사이트와 개선 방안을 확인해보세요.
            </FeatureDescription>
            <Link to="/reports">
              <Button variant="primary" size="small">
                리포트 보기
              </Button>
            </Link>
          </FeatureCard>
        </FeaturesGrid>
      </FeaturesSection>

      <NavigationSection>
        <SectionTitle>바로가기</SectionTitle>

        <NavigationGrid>
          <NavigationCard to="/chat">
            <NavigationIcon>💬</NavigationIcon>
            <NavigationTitle>감정 챗봇</NavigationTitle>
            <NavigationDescription>
              AI와 대화하며 감정을 기록하고 분석받아보세요
            </NavigationDescription>
          </NavigationCard>

          <NavigationCard to="/challenges">
            <NavigationIcon>🎯</NavigationIcon>
            <NavigationTitle>챌린지</NavigationTitle>
            <NavigationDescription>
              맞춤형 셀프케어 챌린지로 감정 상태를 개선해보세요
            </NavigationDescription>
          </NavigationCard>

          <NavigationCard to="/analytics">
            <NavigationIcon>📊</NavigationIcon>
            <NavigationTitle>감정 분석</NavigationTitle>
            <NavigationDescription>
              감정 패턴과 변화를 시각적으로 확인해보세요
            </NavigationDescription>
          </NavigationCard>

          <NavigationCard to="/groups">
            <NavigationIcon>👥</NavigationIcon>
            <NavigationTitle>그룹</NavigationTitle>
            <NavigationDescription>
              비슷한 감정 상태의 사용자들과 그룹을 형성해보세요
            </NavigationDescription>
          </NavigationCard>

          <NavigationCard to="/calendar">
            <NavigationIcon>📅</NavigationIcon>
            <NavigationTitle>캘린더</NavigationTitle>
            <NavigationDescription>
              학사 일정과 챌린지를 체계적으로 관리해보세요
            </NavigationDescription>
          </NavigationCard>

          <NavigationCard to="/reports">
            <NavigationIcon>📈</NavigationIcon>
            <NavigationTitle>리포트</NavigationTitle>
            <NavigationDescription>
              주간/월간 감정 상태 리포트를 확인해보세요
            </NavigationDescription>
          </NavigationCard>
        </NavigationGrid>
      </NavigationSection>
    </HomeContainer>
  );
};
