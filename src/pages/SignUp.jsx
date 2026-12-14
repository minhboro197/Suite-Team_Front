import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/api";

const MIN_PASSWORD_LENGTH = 8; // change this to match your backend's rule

const inputClass =
  "block w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100";

// Turn an API error into a message that says what happened and what to do.
// Adjust the status codes to match what your backend returns.
function getError(err) {
  if (!err.response) {
    return { message: "We can't reach the server. Check your connection and try again." };
  }
  const status = err.response.status;
  if (status === 409) {
    return { message: "An account with this email already exists.", exists: true };
  }
  if (status === 400 || status === 422) {
    return { message: "We couldn't create your account. Check your details and try again." };
  }
  return { message: "Something went wrong on our side. Try again in a moment." };
}

export default function SignUp() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(null); // clear the error as soon as they start fixing it
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // ignore double clicks and repeated Enter presses

    const payload = { ...form, name: form.name.trim(), email: form.email.trim() };
    setLoading(true);
    setError(null);

    try {
      await signup(payload);
      // Hand the email to the sign-in page so it can prefill it and confirm the account was created.
      navigate("/signin", { state: { justSignedUp: true, email: payload.email } });
    } catch (err) {
      setError(getError(err));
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
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="mt-1 text-gray-600">Set up your team's workspace in a minute.</p>
          </div>

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              id="name"
              className={inputClass}
              type="text"
              name="name"
              placeholder="Your name"
              autoComplete="name"
              autoFocus
              required
              value={form.name}
              onChange={handleChange}
            />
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
              required
              value={form.email}
              onChange={handleChange}
              aria-invalid={!!error?.exists}
              aria-describedby={error?.exists ? "signup-error" : undefined}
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
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                required
                value={form.password}
                onChange={handleChange}
                aria-describedby="password-hint"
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
            <p id="password-hint" className="mt-1.5 text-sm text-gray-500">
              Use at least {MIN_PASSWORD_LENGTH} characters.
            </p>
          </div>

          {error && (
            <div
              id="signup-error"
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
              <p>
                {error.message}
                {error.exists && (
                  <>
                    {" "}
                    <Link to="/signin" className="font-semibold underline">
                      Sign in instead
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{" "}
          <Link to="/signin" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}