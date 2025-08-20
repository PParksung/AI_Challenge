import styled from "styled-components";

interface ButtonProps {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "small" | "medium" | "large";
  fullWidth?: boolean;
}

export const Button = styled.button<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  font-weight: 600;
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
  cursor: pointer;
  border: none;
  outline: none;
  text-decoration: none;
  white-space: nowrap;
  position: relative;
  overflow: hidden;

  /* 크기별 스타일 */
  ${({ size = "medium" }) => {
    switch (size) {
      case "small":
        return `
          padding: var(--spacing-sm) var(--spacing-md);
          font-size: 14px;
          min-height: 36px;
        `;
      case "large":
        return `
          padding: var(--spacing-md) var(--spacing-xl);
          font-size: 18px;
          min-height: 52px;
        `;
      default:
        return `
          padding: var(--spacing-md) var(--spacing-lg);
          font-size: 16px;
          min-height: 44px;
        `;
    }
  }}

  /* 너비 설정 */
  ${({ fullWidth }) => fullWidth && "width: 100%;"}

  /* 변형별 스타일 */
  ${({ variant = "primary" }) => {
    switch (variant) {
      case "primary":
        return `
          background: var(--gradient-primary);
          color: var(--white);
          box-shadow: var(--shadow-md);
          
          &:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-lg);
          }
          
          &:active {
            transform: translateY(0);
            box-shadow: var(--shadow-md);
          }
        `;
      case "secondary":
        return `
          background: var(--gradient-secondary);
          color: var(--white);
          box-shadow: var(--shadow-sm);
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: var(--shadow-md);
          }
        `;
      case "outline":
        return `
          background: transparent;
          color: var(--primary-blue);
          border: 2px solid var(--primary-blue);
          
          &:hover {
            background: var(--primary-blue);
            color: var(--white);
            transform: translateY(-1px);
          }
        `;
      case "ghost":
        return `
          background: transparent;
          color: var(--gray-600);
          
          &:hover {
            background: var(--gray-100);
            color: var(--gray-800);
          }
        `;
    }
  }}

  /* 비활성화 상태 */
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: var(--shadow-sm) !important;
  }

  /* 로딩 상태 */
  &:has(svg) {
    svg {
      animation: spin 1s linear infinite;
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* CNU 앱 스타일의 장식적 요소 */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transition: left 0.5s;
  }

  &:hover::before {
    left: 100%;
  }
`;
