export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "analyst" | "viewer";
}

const API_BASE_URL = "/api";

export const authenticateUser = async (
  email: string,
  password: string
): Promise<User | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      const data = await response.json();
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role as "admin" | "analyst" | "viewer",
      };
    }
    return null;
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
};

export const getStoredUser = (): User | null => {
  const stored = localStorage.getItem("cyberork_user");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
};

export const saveUser = (user: User): void => {
  localStorage.setItem("cyberork_user", JSON.stringify(user));
};

export const clearUser = (): void => {
  localStorage.removeItem("cyberork_user");
};
