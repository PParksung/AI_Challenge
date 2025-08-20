import styled from "styled-components";

export const Card = styled.div`
  background: var(--white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--spacing-lg);
  transition: all 0.3s ease;
  border: 1px solid var(--gray-200);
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
    width: 60px;
    height: 60px;
    background: var(--light-blue);
    border-radius: 50%;
    opacity: 0.1;
    z-index: -1;
  }
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--gray-200);
  position: relative;

  /* CNU 앱 스타일의 장식적 점 */
  &::after {
    content: "";
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 40px;
    height: 2px;
    background: var(--gradient-primary);
    border-radius: 1px;
  }
`;

export const CardTitle = styled.h3`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--black);
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

export const CardContent = styled.div`
  color: var(--gray-700);
  line-height: 1.6;
  position: relative;
  z-index: 1;
`;

export const CardFooter = styled.div`
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--gray-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

/* 특별한 카드 변형들 */
export const FeatureCard = styled(Card)`
  text-align: center;
  padding: var(--spacing-xl);

  &::before {
    height: 6px;
    background: var(--gradient-accent);
  }

  &:hover {
    transform: translateY(-8px);
    box-shadow: var(--shadow-xl);
  }
`;

export const StatsCard = styled(Card)`
  text-align: center;
  padding: var(--spacing-lg);

  &::before {
    background: var(--gradient-secondary);
  }

  /* 통계 카드 전용 장식 */
  &::after {
    width: 40px;
    height: 40px;
    background: var(--light-purple);
    opacity: 0.2;
  }
`;

export const InteractiveCard = styled(Card)`
  cursor: pointer;

  &:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: var(--shadow-xl);
  }

  /* 인터랙티브 카드 전용 장식 */
  &::after {
    background: var(--light-pink);
    opacity: 0.15;
  }
`;
