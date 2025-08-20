import React from "react";
import styled from "styled-components";
import { Header } from "./Header";

const LayoutContainer = styled.div`
  min-height: 100vh;
  background: #f8f9fa;
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
`;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <LayoutContainer>
      <Header />
      <Main>{children}</Main>
    </LayoutContainer>
  );
};
