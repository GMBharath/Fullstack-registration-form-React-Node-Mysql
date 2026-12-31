import React, { useState } from "react";
import { useFormik } from "formik";
import { loginValidationSchema } from "../utils/formHelpers";
import {
  pageStyle,
  containerStyle,
  headlineRowStyle,
  headlineStyle,
  bannerStyle,
  primaryButtonStyle,
} from "../utils/styles";
import TextInput from "./TextInput";

function LoginPage({ onGoToRegister , onLoginSuccess}) {
  const [loginMessage, setLoginMessage] = useState("");
  const [loginError, setLoginError] = useState("");

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginValidationSchema,
    onSubmit: async (values) => {
      setLoginMessage("");
      setLoginError("");
      try {
        const response = await fetch("http://localhost:5000/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
          credentials : "include"
        });
        const data = await response.json();

        if (response.ok) {
          localStorage.setItem("token",data.token);
          onLoginSuccess(data.user);
        } else {
          setLoginError(data.error || "Login failed");
        }
      } catch (err) {
        setLoginError("Could not reach the backend server");
      }
    },
  });

  return (
    <div style={pageStyle}>
      <div style={{ ...containerStyle, maxWidth: "420px" }}>
        <div style={headlineRowStyle}>
          <h2 style={headlineStyle}>Login</h2>
          {loginMessage && <span style={bannerStyle}>{loginMessage}</span>}
        </div>

        <form onSubmit={formik.handleSubmit} noValidate>
          <TextInput
            label="Email Address"
            name="email"
            type="email"
            placeholder="Enter Email"
            formik={formik}
          />
          <TextInput
            label="Password"
            name="password"
            type="password"
            maxLength={10}
            placeholder="Enter Your Password"
            formik={formik}
          />

          {loginError && (
            <p style={{ color: "#dc2626", fontSize: "12px", margin: "4px 0 8px 0" }}>
              {loginError}
            </p>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "8px",
            }}
          >
            <button
              type="button"
              onClick={onGoToRegister}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "#1e3a8a",
                fontSize: "13px",
                fontWeight: "600",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              New user? Register here
            </button>

            <button type="submit" style={primaryButtonStyle}>
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
