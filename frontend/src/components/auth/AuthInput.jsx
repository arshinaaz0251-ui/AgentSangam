
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthInput({
  label,
  icon: Icon,
  type = "text",
  ...props
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>

      <div className="auth-input-wrapper">
        {Icon && <Icon size={19} />}

        <input
          {...props}
          id={id}
          type={isPassword && visible ? "text" : type}
        />

        {isPassword && (
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setVisible(!visible)}
            aria-label={
              visible ? "Hide password" : "Show password"
            }
          >
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
    </div>
  );
}
