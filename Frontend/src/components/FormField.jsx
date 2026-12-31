import React from "react";
import { labelStyle, requiredStar, errorStyle } from "../utils/styles";

function FormField({ label, htmlFor, error, touched, fullWidth, children }) {
  return (
    <div style={fullWidth ? { gridColumn: "1 / -1" } : undefined}>
      <label htmlFor={htmlFor} style={labelStyle}>
        {label}
        <span style={requiredStar}>*</span>
      </label>
      {children}
      <p style={errorStyle}>{touched && error ? error : ""}</p>
    </div>
  );
}

export default FormField;
