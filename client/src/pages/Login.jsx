import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../client/src/context/useAuth.js";
import { fieldErrorsFrom } from "../../../client/src/api/client.js";
import AuthField from "../../../client/src/components/AuthField.jsx";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      // On success PublicOnlyRoute redirects, so there is nothing to navigate to here.
      await login(form);
    } catch (err) {
      setError(err.message);
      setFieldErrors(fieldErrorsFrom(err));
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Log in</h1>
        <p className="auth-subtitle">Welcome back to ShareCircle.</p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
          required
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          required
        />

        <button className="auth-button" type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </button>

        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
