import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { User } from "../types";
import { authAPI } from "../services/api";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      checkAuth();
    } else {
      setIsLoading(false);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.getProfile();
      console.log("Profile response:", response); // 디버깅용

      // 백엔드 응답 구조에 맞게 수정
      if (response.data.success && response.data.data) {
        setUser(response.data.data);
      } else {
        throw new Error("Invalid profile data");
      }
    } catch (error) {
      console.error("Check auth error:", error); // 디버깅용
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    try {
      const response = await authAPI.login({ username, password });
      console.log("Login response:", response); // 디버깅용

      // 백엔드 응답 구조에 맞게 수정
      if (response.data.success && response.data.data) {
        const { token, user: userData } = response.data.data;
        localStorage.setItem("token", token);
        setUser(userData);
        console.log("User set:", userData); // 디버깅용
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      console.error("Login error:", error); // 디버깅용
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    console.log("User logged out"); // 디버깅용
  };

  const register = async (
    username: string,
    email: string,
    password: string
  ) => {
    await authAPI.register({ username, email, password });
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
  };

  console.log("AuthContext value:", value); // 디버깅용

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
