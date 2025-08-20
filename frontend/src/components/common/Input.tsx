import styled from "styled-components";

interface InputProps {
  hasError?: boolean;
  style?: React.CSSProperties;
}

export const Input = styled.input.attrs<InputProps>(({ ...props }) => ({
  ...props,
  // hasError는 DOM에 전달하지 않음
}))<InputProps>`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid ${({ hasError }) => (hasError ? "#e74c3c" : "#e1e5e9")};
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #adb5bd;
  }
`;

export const TextArea = styled.textarea.attrs<InputProps>(({ ...props }) => ({
  ...props,
  // hasError는 DOM에 전달하지 않음
}))<InputProps>`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid ${({ hasError }) => (hasError ? "#e74c3c" : "#e1e5e9")};
  border-radius: 8px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #adb5bd;
  }
`;
