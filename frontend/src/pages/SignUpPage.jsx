import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  User,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import useAuth from "../hooks/useAuth";

export default function SignUpPage() {
  const navigate = useNavigate();

  const {
    signup,
    user,
    loading,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");

    if (name.trim().length < 2) {
      setMessage("Please enter a valid name.");
      return;
    }

    if (password.length < 8) {
      setMessage(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await signup(name.trim(), email, password);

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
      title="Create Your Account"
      subtitle="Join the multi-agent engineering workspace."
    >

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >

        <AuthInput
          label="Full name"
          icon={User}
          placeholder="Enter your name"
          autoComplete="name"
          value={name}
          maxLength={100}
          onChange={(event) =>
            setName(event.target.value)
          }
          required
        />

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
          placeholder="Create a password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          required
        />

        <AuthInput
          label="Confirm password"
          icon={Lock}
          type="password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(event.target.value)
          }
          required
        />

        <button
          type="submit"
          className="auth-submit"
          disabled={submitting || loading}
        >
          {submitting
            ? "Creating Account..."
            : "Create Account"}

          <ArrowRight size={20} />
        </button>

        {message && (
          <p className="auth-message" role="alert">
            {message}
          </p>
        )}

      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/signin">Sign In</Link>
      </p>

      <Link to="/" className="auth-demo">
        Back to Home
        <ArrowRight size={16} />
      </Link>

    </AuthLayout>
  );
}