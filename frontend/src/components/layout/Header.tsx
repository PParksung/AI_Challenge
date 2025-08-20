import React from "react";
import styled from "styled-components";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../common/Button";

const HeaderContainer = styled.header`
  background: var(--white);
  border-bottom: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  text-decoration: none;
  color: var(--black);
  font-weight: 700;
  font-size: 1.5rem;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  .logo-icon {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .logo-text {
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const Navigation = styled.nav`
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)<{ $isActive: boolean }>`
  text-decoration: none;
  color: ${({ $isActive }) =>
    $isActive ? "var(--primary-blue)" : "var(--gray-600)"};
  font-weight: ${({ $isActive }) => ($isActive ? "600" : "500")};
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
  position: relative;

  /* CNU 앱 스타일의 활성 상태 표시 */
  &::after {
    content: "";
    position: absolute;
    bottom: -2px;
    left: 50%;
    transform: translateX(-50%);
    width: ${({ $isActive }) => ($isActive ? "20px" : "0")};
    height: 3px;
    background: var(--gradient-primary);
    border-radius: 2px;
    transition: width 0.2s ease;
  }

  &:hover {
    color: var(--primary-blue);
    background: var(--gray-50);

    &::after {
      width: 20px;
    }
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--gray-50);
  border-radius: var(--radius-md);
  border: 1px solid var(--gray-200);
  transition: all 0.2s ease;

  &:hover {
    background: var(--gray-100);
    border-color: var(--light-blue);
  }
`;

const UserAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gradient-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-weight: 600;
  font-size: 0.875rem;
`;

const UserName = styled.span`
  color: var(--gray-700);
  font-weight: 500;
  font-size: 0.875rem;
`;

const LogoutButton = styled.button`
  background: var(--white);
  color: var(--gray-600);
  border: 1px solid var(--gray-300);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
    color: var(--gray-800);
    transform: translateY(-1px);
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--gray-600);
  padding: var(--spacing-sm);

  @media (max-width: 768px) {
    display: block;
  }
`;

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("로그아웃 실패:", error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <HeaderContainer>
      <HeaderContent>
        <Logo to="/">
          <span className="logo-icon">
            <img src="/충대로고.svg" alt="충남대학교 로고" />
          </span>
          <span className="logo-text">CNU</span>
        </Logo>

        <Navigation>
          <NavLink to="/chat" $isActive={isActive("/chat")}>
            챗봇
          </NavLink>
          <NavLink to="/challenges" $isActive={isActive("/challenges")}>
            챌린지
          </NavLink>
          <NavLink to="/groups" $isActive={isActive("/groups")}>
            그룹
          </NavLink>
          <NavLink to="/calendar" $isActive={isActive("/calendar")}>
            캘린더
          </NavLink>
          <NavLink to="/reports" $isActive={isActive("/reports")}>
            리포트
          </NavLink>
          <NavLink to="/analytics" $isActive={isActive("/analytics")}>
            감정 분석
          </NavLink>
        </Navigation>

        <UserSection>
          {user ? (
            <>
              <UserInfo>
                <UserAvatar>
                  {user.username?.charAt(0).toUpperCase() || "U"}
                </UserAvatar>
                <UserName>{user.username || "사용자"}</UserName>
              </UserInfo>
              <LogoutButton onClick={handleLogout}>로그아웃</LogoutButton>
            </>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="small">
                로그인
              </Button>
            </Link>
          )}
        </UserSection>

        <MobileMenuButton>☰</MobileMenuButton>
      </HeaderContent>
    </HeaderContainer>
  );
};
