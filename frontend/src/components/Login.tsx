import { useState } from "react";
import { API_URL } from "../services/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/login?email=${encodeURIComponent(
          email
        )}&password=${encodeURIComponent(password)}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Invalid email or password"
        );
      }

      console.log("Login successful:", data);

      // Store JWT
      localStorage.setItem(
        "access_token",
        data.access_token
      );

      // Store logged-in user
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Update App state
      onLogin(data.user);

    } catch (error) {
      console.error("Login error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Login failed"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-slate-100 lg:grid-cols-[42%_58%]">
      <section className="relative hidden overflow-hidden bg-[#183568] px-12 py-14 text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold shadow-lg shadow-blue-950/20">
            C
          </div>
          <span className="text-xl font-bold tracking-tight">CorpHR</span>
        </div>

        <div className="mt-24 max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Manage your team with confidence
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-8 text-blue-200">
            A unified platform for HR operations, employee records, and workforce analytics.
          </p>
        </div>

        <div className="mt-auto grid max-w-lg grid-cols-3 gap-4">
          {[
            ["8", "Employees"],
            ["7", "Departments"],
            ["75%", "Active Rate"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-blue-400/20 px-4 py-5">
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="mt-1 text-sm text-blue-200">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold tracking-tight text-slate-950">Welcome back</h1>
            <p className="mt-2 text-base text-slate-500">
              Sign in to your admin account to continue.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-slate-800">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@corp.io"
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-2 block text-sm font-semibold text-slate-800">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-[#183568] to-blue-600 py-3.5 font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-slate-400">
            Demo credentials: admin@corp.io / password123
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;