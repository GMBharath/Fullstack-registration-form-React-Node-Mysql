import React, { useState } from "react";
import FormField from "./FormField";
import { inputStyle } from "../utils/styles";

function TextInput({
  label,
  name,
  formik,
  placeholder,
  type = "text",
  maxLength,
  filterPattern,
  isTextarea = false,
  fullWidth = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";

  const handleChange = (e) => {
    let val = e.target.value;
    if (filterPattern) val = val.replace(filterPattern, "");
    if (maxLength) val = val.slice(0, maxLength);
    formik.setFieldValue(name, val);
  };

  return (
    <FormField
      label={label}
      htmlFor={name}
      error={formik.errors[name]}
      touched={formik.touched[name]}
      fullWidth={fullWidth}
    >
      {isTextarea ? (
        <textarea
          id={name}
          name={name}
          style={{ ...inputStyle, height: "48px", resize: "none" }}
          value={formik.values[name]}
          onChange={handleChange}
          onBlur={formik.handleBlur}
          placeholder={placeholder}
        />
      ) : (
        <div style={{ position: "relative" }}>
          <input
            id={name}
            name={name}
            type={isPasswordField && showPassword ? "text" : type}
            maxLength={maxLength}
            style={isPasswordField ? { ...inputStyle, paddingRight: "36px" } : inputStyle}
            value={formik.values[name]}
            onChange={handleChange}
            onBlur={formik.handleBlur}
            placeholder={placeholder}
          />
          {isPasswordField && (
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: "#1e3a8a",
                cursor: "pointer",
                padding: 0,
                display: "flex",
                alignItems: "center",
              }}
            >
              {showPassword ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          )}
        </div>
      )}
    </FormField>
  );
}

export default TextInput;
