
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getCurrentUser, loginUser, registerUser } from "../api/auth";
import api from "../api/client";

type AuthContextType = {
  user: any;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function extractToken(response: any) {
  return (
    response?.token ??
    response?.data?.token ??
    response?.accessToken ??
    response?.data?.accessToken
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("frigga_token");

    if (!token) {
      setLoading(false);
      return;
    }

    getCurrentUser()
      .then((response) => setUser(response.user ?? response.data?.user ?? response.data ?? response))
      .catch(() => {
        localStorage.removeItem("frigga_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = async (response: any) => {
    const token = extractToken(response);

    if (!token) {
      throw new Error("The authentication response did not contain a token.");
    }

    localStorage.setItem("frigga_token", token);

    const profile = await getCurrentUser();
    setUser(profile.user ?? profile.data?.user ?? profile.data ?? profile);
  };

  const login = async (email: string, password: string) => {
    const response = await loginUser({ email, password });
    await saveSession(response);
  };

  const register = async (email: string, password: string) => {
    const response = await registerUser({ email, password });
    await saveSession(response);
  };

  const logout = () => {
    localStorage.removeItem("frigga_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}