import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  :root {
    /* CNU 앱 디자인 기반 색상 팔레트 */
    --primary-blue: #1e40af;      /* 진한 파란색 (말/유니콘 캐릭터) */
    --secondary-blue: #3b82f6;    /* 중간 파란색 (말/유니콘 꼬리) */
    --light-blue: #93c5fd;        /* 연한 파란색 (말/유니콘 점박이) */
    --teal: #0d9488;              /* 청록색 (말/유니콘 갈기) */
    --light-purple: #c4b5fd;      /* 연보라색 (배경 장식) */
    --light-pink: #f9a8d4;        /* 연분홍색 (배경 장식) */
    --light-gray: #e5e7eb;        /* 연회색 (배경 장식) */
    
    /* 기존 색상 유지 */
    --white: #ffffff;
    --black: #1a1a1a;
    --gray-100: #f8f9fa;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #6c757d;
    --gray-700: #495057;
    --gray-800: #343a40;
    --gray-900: #212529;
    
    /* 그라데이션 */
    --gradient-primary: linear-gradient(135deg, var(--primary-blue) 0%, var(--teal) 100%);
    --gradient-secondary: linear-gradient(135deg, var(--light-blue) 0%, var(--light-purple) 100%);
    --gradient-accent: linear-gradient(135deg, var(--light-purple) 0%, var(--light-pink) 100%);
    
    /* 그림자 */
    --shadow-sm: 0 2px 8px rgba(30, 64, 175, 0.1);
    --shadow-md: 0 4px 20px rgba(30, 64, 175, 0.15);
    --shadow-lg: 0 8px 40px rgba(30, 64, 175, 0.2);
    --shadow-xl: 0 20px 60px rgba(30, 64, 175, 0.25);
    
    /* 테두리 반경 */
    --radius-sm: 8px;
    --radius-md: 16px;
    --radius-lg: 24px;
    --radius-xl: 32px;
    
    /* 간격 */
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    --spacing-2xl: 48px;
    --spacing-3xl: 64px;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background: var(--white);
    color: var(--black);
    line-height: 1.6;
  }

  /* CNU 앱 스타일의 장식적 배경 요소 */
  .cnu-background {
    position: relative;
    overflow: hidden;
  }

  .cnu-background::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 20%, var(--light-blue) 0%, transparent 50%),
      radial-gradient(circle at 80% 30%, var(--light-purple) 0%, transparent 50%),
      radial-gradient(circle at 40% 80%, var(--light-pink) 0%, transparent 50%);
    opacity: 0.1;
    z-index: -1;
  }

  /* 기하학적 장식 요소 */
  .cnu-decoration {
    position: absolute;
    z-index: -1;
  }

  .cnu-decoration.circle {
    border-radius: 50%;
    background: var(--light-blue);
    opacity: 0.3;
  }

  .cnu-decoration.dots {
    background-image: radial-gradient(circle, var(--light-purple) 2px, transparent 2px);
    background-size: 20px 20px;
    opacity: 0.4;
  }

  .cnu-decoration.wavy {
    background: var(--light-pink);
    opacity: 0.2;
    border-radius: 50%;
  }

  /* 스크롤바 스타일링 */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--gray-100);
    border-radius: var(--radius-sm);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--light-blue);
    border-radius: var(--radius-sm);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--secondary-blue);
  }

  /* 포커스 스타일 */
  *:focus {
    outline: 2px solid var(--primary-blue);
    outline-offset: 2px;
  }

  /* 선택 텍스트 스타일 */
  ::selection {
    background: var(--light-blue);
    color: var(--black);
  }

  /* 버튼 기본 스타일 */
  button {
    cursor: pointer;
    border: none;
    background: none;
    font-family: inherit;
  }

  /* 링크 기본 스타일 */
  a {
    color: inherit;
    text-decoration: none;
  }

  /* 입력 필드 기본 스타일 */
  input, textarea {
    font-family: inherit;
    border: none;
    outline: none;
  }

  /* 리스트 기본 스타일 */
  ul, ol {
    list-style: none;
  }

  /* 이미지 기본 스타일 */
  img {
    max-width: 100%;
    height: auto;
  }
`;
