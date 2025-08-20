import React, { useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";

const LoginContainer = styled.div`
  min-height: 100vh;
  background: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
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

  /* 장식적 요소들 */
  .decoration-circle-1 {
    position: absolute;
    top: 15%;
    left: 10%;
    width: 100px;
    height: 100px;
    background: var(--light-blue);
    border-radius: 50%;
    opacity: 0.1;
    z-index: -1;
  }

  .decoration-circle-2 {
    position: absolute;
    bottom: 20%;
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
    top: 60%;
    left: 5%;
    width: 80px;
    height: 40px;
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

const LoginCard = styled(Card)`
  width: 100%;
  max-width: 400px;
  padding: var(--spacing-2xl);
  text-align: center;
  position: relative;
  z-index: 1;

  /* CNU 앱 스타일의 특별한 장식 */
  &::before {
    height: 6px;
    background: var(--gradient-primary);
  }

  &::after {
    width: 80px;
    height: 80px;
    background: var(--teal);
    opacity: 0.08;
  }
`;

const Logo = styled.div`
  font-size: 2.5rem;
  margin-bottom: var(--spacing-lg);
  display: block;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: var(--spacing-md);
  color: var(--black);
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  color: var(--gray-600);
  margin-bottom: var(--spacing-xl);
  line-height: 1.5;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
`;

const InputGroup = styled.div`
  text-align: left;
`;

const Label = styled.label`
  display: block;
  margin-bottom: var(--spacing-sm);
  font-weight: 600;
  color: var(--gray-700);
  font-size: 0.9rem;
`;

const Input = styled.input`
  width: 100%;
  padding: var(--spacing-md);
  border: 2px solid var(--gray-200);
  border-radius: var(--radius-md);
  font-size: 1rem;
  transition: all 0.2s ease;
  background: var(--white);

  &:focus {
    border-color: var(--primary-blue);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.1);
  }

  &::placeholder {
    color: var(--gray-400);
  }
`;

const ErrorMessage = styled.div`
  color: #dc2626;
  font-size: 0.875rem;
  margin-top: var(--spacing-sm);
  text-align: left;
  padding: var(--spacing-sm);
  background: #fef2f2;
  border-radius: var(--radius-sm);
  border: 1px solid #fecaca;
`;

const ForgotPassword = styled(Link)`
  color: var(--primary-blue);
  text-decoration: none;
  font-size: 0.875rem;
  margin-top: var(--spacing-sm);
  display: inline-block;
  transition: color 0.2s ease;

  &:hover {
    color: var(--secondary-blue);
    text-decoration: underline;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  margin: var(--spacing-xl) 0;
  color: var(--gray-500);
  font-size: 0.875rem;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--gray-300);
  }

  span {
    padding: 0 var(--spacing-md);
  }
`;

const SignUpLink = styled.div`
  margin-top: var(--spacing-xl);
  color: var(--gray-600);
  font-size: 0.875rem;

  a {
    color: var(--primary-blue);
    text-decoration: none;
    font-weight: 600;
    margin-left: var(--spacing-xs);

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      navigate("/");
    } catch {
      setError("로그인에 실패했습니다. 아이디와 비밀번호를 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginContainer>
      {/* CNU 앱 스타일의 장식 요소들 */}
      <div className="decoration-circle-1"></div>
      <div className="decoration-circle-2"></div>
      <div className="decoration-dots"></div>

      <LoginCard>
        <Logo>
          <img
            src="/충대로고.svg"
            alt="충남대학교 로고"
            style={{ width: "48px", height: "48px" }}
          />
        </Logo>
        <Title>CNU 감정케어</Title>
        <Subtitle>
          AI와 함께하는 감정 분석과 챌린지를 통해
          <br />더 건강한 정서 상태를 만들어보세요
        </Subtitle>

        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="아이디 또는 이메일"
              required
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <ForgotPassword to="/forgot-password">
              비밀번호를 잊으셨나요?
            </ForgotPassword>
          </InputGroup>

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <Button
            type="submit"
            variant="primary"
            size="large"
            fullWidth
            disabled={isLoading}
          >
            {isLoading ? "로그인 중..." : "로그인"}
          </Button>
        </Form>

        <Divider>
          <span>또는</span>
        </Divider>

        <SignUpLink>
          계정이 없으신가요?
          <Link to="/register">회원가입</Link>
        </SignUpLink>
      </LoginCard>
    </LoginContainer>
  );
};
