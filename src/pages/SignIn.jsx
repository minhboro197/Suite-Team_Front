import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signin } from "../services/api";

const inputClass =
  "block w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100";


function getErrorMessage(err) {
  if (!err.response) {
    return "We can't reach the server. Check your connection and try again.";
  }
  const status = err.response.status;
  if (status === 400 || status === 401 || status === 403) {
    return "That email and password don't match. Check them and try again.";
  }
  return "Something went wrong on our side. Try again in a moment.";
}

export default function SignIn() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const email = form.email.trim();
    setLoading(true);
    setError("");

    try {
      const response = await signin({ ...form, email });
      localStorage.setItem("atk", response.data);
      localStorage.setItem("email", email);
      navigate("/kanban");
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 block text-center text-2xl font-extrabold tracking-tight text-gray-900">
          Aurora
        </Link>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8"
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Sign in</h1>
            <p className="mt-1 text-gray-600">Pick up where your team left off.</p>
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              className={inputClass}
              type="email"
              name="email"
              placeholder="you@company.com"
              autoComplete="email"
              autoFocus
              required
              value={form.email}
              onChange={handleChange}
              aria-invalid={!!error}
              aria-describedby={error ? "signin-error" : undefined}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                className={`${inputClass} pr-11`}
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
                aria-invalid={!!error}
                aria-describedby={error ? "signin-error" : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true" />
              </button>
            </div>
          </div>

          {error && (
            <div
              id="signin-error"
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          New to Aurora?{" "}
          <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}