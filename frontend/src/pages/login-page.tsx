import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { authenticateUser } from "@/lib/auth";

const DEMO_USERS = [
  { email: "admin@cyberork.com", password: "admin123" },
  { email: "analyst@cyberork.com", password: "analyst123" },
  { email: "viewer@cyberork.com", password: "viewer123" },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await authenticateUser(email, password);
      if (user) {
        login(user);
        navigate("/dashboard");
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } catch (err) {
      setError("An error occurred during authentication. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      {/* Animated background grid */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(68,68,68,.2)_25%,rgba(68,68,68,.2)_50%,transparent_50%,transparent_75%,rgba(68,68,68,.2)_75%,rgba(68,68,68,.2))] bg-[length:60px_60px] animate-pulse opacity-10"></div>
      </div>

      {/* Login Card */}
      <div className="relative w-full max-w-md">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-lg blur opacity-20 group-hover:opacity-100 transition duration-1000"></div>
        <div className="relative bg-slate-900 border border-slate-700 rounded-lg shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="relative bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-8">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-12 h-12 text-white mr-3" />
              <h1 className="text-3xl font-bold text-white">CyberOrk</h1>
            </div>
            <p className="text-center text-cyan-100 text-sm font-medium">
              Security Orchestration Platform
            </p>
          </div>

          {/* Form Content */}
          <div className="px-6 py-8">
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                  required
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300 transition"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-900 border border-red-700 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Authenticating..." : "Sign In"}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-slate-700"></div>
              <span className="text-xs text-slate-500 font-medium">Demo Users</span>
              <div className="flex-1 h-px bg-slate-700"></div>
            </div>

            {/* Demo Login Buttons */}
            <div className="space-y-2">
              {DEMO_USERS.map((demoUser) => (
                <button
                  key={demoUser.email}
                  type="button"
                  onClick={() => handleDemoLogin(demoUser.email, demoUser.password)}
                  className="w-full p-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-300 text-sm transition duration-200 flex items-center justify-between group"
                >
                  <div className="text-left">
                    <div className="font-medium group-hover:text-cyan-400 transition">
                      {demoUser.email.split("@")[0].charAt(0).toUpperCase() +
                        demoUser.email.split("@")[0].slice(1).replace(/([A-Z])/g, " $1")}
                    </div>
                    <div className="text-xs text-slate-500">{demoUser.email}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Info */}
            <p className="text-center text-xs text-slate-500 mt-6">
              Click on a demo account to auto-fill credentials above
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
