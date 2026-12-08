import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import useAuth from "../hooks/useAuth";

export default function SignInPage() {
  const navigate = useNavigate();

  const {
    signin,
    user,
    loading,
    sessionError,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setSubmitting(true);

    try {
      await signin(email, password);

      navigate("/dashboard", {
        replace: true,
      });

    } catch (error) {
      setMessage(error.message);

    } finally {
      setSubmitting(false);
    }
  }

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Continue your AI engineering journey."
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        <AuthInput
          label="Email address"
          icon={Mail}
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          required
        />

        <AuthInput
          label="Password"
          icon={Lock}
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          required
        />

        <button
          type="submit"
          className="auth-submit"
          disabled={submitting || loading}
        >
          {submitting ? "Signing In..." : "Sign In"}

          <ArrowRight size={20} />
        </button>

        {(message || sessionError) && (
          <p className="auth-message" role="alert">
            {message || sessionError}
          </p>
        )}

      </form>

      <p className="auth-switch">
        Don't have an account?{" "}
        <Link to="/signup">Create Account</Link>
      </p>

      <Link to="/" className="auth-demo">
        Back to Home
        <ArrowRight size={16} />
      </Link>

    </AuthLayout>
  );
}