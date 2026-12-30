import { forwardRef, useId, useState } from 'react';

const Input = forwardRef(function Input(
  {
    label,
    id,
    type = 'text',
    error,
    hint,
    required = false,
    leftIcon = null,
    rightElement = null,
    className = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const inputClasses = [
    'fs-input',
    leftIcon ? 'has-left-icon' : '',
    isPassword || rightElement ? 'has-right-action' : '',
    error ? 'is-error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="fs-field">
      {label && (
        <label htmlFor={inputId} className="fs-label">
          <span>{label}</span>
          {required && (
            <span className="fs-required-star" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="fs-input-wrap">
        {leftIcon && (
          <span className="fs-input-left-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          className={inputClasses}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />

        {(isPassword || rightElement) && (
          <div className="fs-input-right-action">
            {isPassword ? (
              <button
                type="button"
                className="fs-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            ) : (
              rightElement
            )}
          </div>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="fs-field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="fs-field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
