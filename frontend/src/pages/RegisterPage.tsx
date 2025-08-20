import React, { useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/common/Card";

const RegisterContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const RegisterCard = styled(Card)`
  width: 100%;
  max-width: 450px;
  background: white;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #4a4a4a;
  font-size: 14px;
`;

const ErrorMessage = styled.div`
  color: #e74c3c;
  font-size: 14px;
  margin-top: 4px;
`;

const SuccessMessage = styled.div`
  color: #28a745;
  font-size: 14px;
  margin-top: 4px;
`;

const PasswordStrength = styled.div<{ strength: "weak" | "medium" | "strong" }>`
  font-size: 12px;
  margin-top: 4px;
  color: ${({ strength }) => {
    switch (strength) {
      case "weak":
        return "#e74c3c";
      case "medium":
        return "#f39c12";
      case "strong":
        return "#27ae60";
      default:
        return "#adb5bd";
    }
  }};
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 24px;
  color: #6c757d;
  font-size: 14px;
`;

const StyledLink = styled(Link)`
  color: #667eea;
  text-decoration: none;
  font-weight: 600;

  &:hover {
    text-decoration: underline;
  }
`;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // 에러 메시지 제거
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const getPasswordStrength = (
    password: string
  ): "weak" | "medium" | "strong" => {
    if (password.length < 6) return "weak";
    if (password.length < 10) return "medium";
    return "strong";
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // 아이디 검증
    if (!formData.username.trim()) {
      newErrors.username = "아이디를 입력해주세요.";
    } else if (formData.username.length < 3) {
      newErrors.username = "아이디는 3자 이상이어야 합니다.";
    }

    // 이메일 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = "이메일을 입력해주세요.";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "올바른 이메일 형식을 입력해주세요.";
    }

    // 비밀번호 검증
    if (!formData.password) {
      newErrors.password = "비밀번호를 입력해주세요.";
    } else if (formData.password.length < 6) {
      newErrors.password = "비밀번호는 6자 이상이어야 합니다.";
    }

    // 비밀번호 확인
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await register(formData.username, formData.email, formData.password);
      setSuccessMessage(
        "회원가입이 완료되었습니다! 로그인 페이지로 이동합니다."
      );

      // 잠시 후 로그인 페이지로 이동
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: any) {
      setErrors({
        general:
          error.response?.data?.message ||
          "회원가입에 실패했습니다. 다시 시도해주세요.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RegisterContainer>
      <RegisterCard>
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
        </CardHeader>

        <CardContent>
          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label htmlFor="username">아이디</Label>
              <Input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                placeholder="3자 이상의 아이디를 입력하세요"
                error={!!errors.username}
                fullWidth
              />
              {errors.username && (
                <ErrorMessage>{errors.username}</ErrorMessage>
              )}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="이메일을 입력하세요"
                error={!!errors.email}
                fullWidth
              />
              {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="6자 이상의 비밀번호를 입력하세요"
                error={!!errors.password}
                fullWidth
              />
              {errors.password && (
                <ErrorMessage>{errors.password}</ErrorMessage>
              )}
              {formData.password && (
                <PasswordStrength
                  strength={getPasswordStrength(formData.password)}
                >
                  비밀번호 강도:{" "}
                  {getPasswordStrength(formData.password) === "weak"
                    ? "약함"
                    : getPasswordStrength(formData.password) === "medium"
                    ? "보통"
                    : "강함"}
                </PasswordStrength>
              )}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="confirmPassword">비밀번호 확인</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="비밀번호를 다시 입력하세요"
                error={!!errors.confirmPassword}
                fullWidth
              />
              {errors.confirmPassword && (
                <ErrorMessage>{errors.confirmPassword}</ErrorMessage>
              )}
            </FormGroup>

            {errors.general && <ErrorMessage>{errors.general}</ErrorMessage>}
            {successMessage && (
              <SuccessMessage>{successMessage}</SuccessMessage>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? "가입 중..." : "회원가입"}
            </Button>
          </Form>

          <Footer>
            이미 계정이 있으신가요? <StyledLink to="/login">로그인</StyledLink>
          </Footer>
        </CardContent>
      </RegisterCard>
    </RegisterContainer>
  );
};
