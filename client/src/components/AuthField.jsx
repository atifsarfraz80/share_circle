import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function AuthField({
  id,
  label,
  error,
  hint,
  type = 'text',
  icon: Icon = null,
  ...inputProps
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="sc-field">
      <label className="sc-field__label" htmlFor={id}>
        {label}
      </label>

      <div className="sc-input-wrap">
        {Icon && (
          <span className="sc-input-wrap__icon" aria-hidden="true">
            <Icon />
          </span>
        )}
        <input
          id={id}
          name={id}
          type={resolvedType}
          className={`sc-input${Icon ? ' sc-input--with-icon' : ''}${isPassword ? ' sc-input--with-action' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            className="sc-input-toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>

      {hint && !error && (
        <p id={`${id}-hint`} className="sc-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="sc-field__error" role="alert">
          <AlertCircle aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
