import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import { validationSchema } from "./utils/formHelpers";

import {
  pageStyle,
  containerStyle,
  headlineRowStyle,
  headlineStyle,
  bannerStyle,
  formStyle,
  primaryButtonStyle,
} from "./utils/styles";

import TextInput from "./components/TextInput";
import DatePickerField from "./components/DatePickerField";
import RadioGroup from "./components/RadioGroup";
import SelectField from "./components/SelectField";
import MultiSelect from "./components/MultiSelect";
import LoginPage from "./components/LoginPage";
import DashBoard from "./components/Dashboard";

function App() {
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [genderOptions, setGenderOptions] = useState([]);
  const [skillOptions, setSkillOptions] = useState([]);
  const [hobbyOptions, setHobbyOptions] = useState([]);
  const [page, setPage] = useState("login");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/gender")
      .then((res) => res.json())
      .then((data) => setGenderOptions(data))
      .catch((err) => console.error("Error loading gender:", err));

    fetch("http://localhost:5000/api/skill")
      .then((res) => res.json())
      .then((data) => setSkillOptions(data))
      .catch((err) => console.error("Error loading skill:", err));

    fetch("http://localhost:5000/api/hobby")
      .then((res) => res.json())
      .then((data) => setHobbyOptions(data))
      .catch((err) => console.error("Error loading hobby:", err));

    const restoreSession = async () => {
      try {
        const fetchMe = (token) =>
          fetch("http://localhost:5000/api/me", {
            headers: { Authorization: `Bearer ${token}` },
          });

        let token = localStorage.getItem("token");
        let res = token ? await fetchMe(token) : null;

        if (!res || res.status === 401) {
          const refreshRes = await fetch("http://localhost:5000/api/refresh", {
            method: "POST",
            credentials: "include",
          });

          if (!refreshRes.ok) {
            localStorage.removeItem("token");
            return;
          }

          const refreshData = await refreshRes.json();
          token = refreshData.token;
          localStorage.setItem("token", token);
          res = await fetchMe(token);
        }

        if (res.ok) {
          const data = await res.json();
          setLoggedInUser(data.user);
          setPage("dashboard");
        } else {
          localStorage.removeItem("token");
        }
      } catch {
        localStorage.removeItem("token");
      } finally {
        setCheckingAuth(false);
      }
    };

    restoreSession();
  }, []);

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      dob: "",
      gender: "",
      email: "",
      number: "",
      address: "",
      skill: "",
      hobby: [],
      password: "",
      confirmPassword: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const response = await fetch("http://localhost:5000/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        const data = await response.json();

        if (response.ok) {
          console.log("Saved to MySQL:", data);
          resetForm();
          setSubmitSuccess(true);
          setTimeout(() => setSubmitSuccess(false), 3000);
        } else {
          alert(data.error || "Failed to save registration");
        }
      } catch (error) {
        console.error("Connection error:", error);
        alert("Could not reach the backend server");
      }
    },
  });

  if (checkingAuth) {
    return <div style={pageStyle}>Loading...</div>;
  }

  if (page === "login") {
    return (
      <LoginPage
        onGoToRegister={() => setPage("register")}
        onLoginSuccess={(user) => {
          setLoggedInUser(user);
          setPage("dashboard");
        }}
      />
    );
  }

  if (page === "dashboard" && loggedInUser) {
    return (
      <DashBoard
        user={loggedInUser}
        onLogout={async () => {
          try {
            await fetch("http://localhost:5000/api/logout", {
              method: "POST",
              credentials: "include",
            });
          } finally {
            localStorage.removeItem("token");
            setLoggedInUser(null);
            setPage("login");
          }
        }}
      />
    );
  }

  return (
    <div style={{ ...pageStyle, height: "auto", minHeight: "100vh", overflowY: "auto" }}>
      <div style={containerStyle}>
        <div style={headlineRowStyle}>
          <h2 style={headlineStyle}>Registration Form</h2>
          {submitSuccess && <span style={bannerStyle}>Registration successful!</span>}
        </div>

        <form onSubmit={formik.handleSubmit} style={formStyle} noValidate>
          <TextInput
            label="First Name"
            name="firstName"
            placeholder="Enter First Name"
            filterPattern={/[^a-zA-Z]/g}
            formik={formik}
          />
          <TextInput
            label="Last Name"
            name="lastName"
            placeholder="Enter Last Name"
            filterPattern={/[^a-zA-Z]/g}
            formik={formik}
          />
          <DatePickerField label="Date Of Birth" name="dob" formik={formik} />
          <RadioGroup label="Gender" name="gender" options={genderOptions} formik={formik} />
          <TextInput label="Email Address" name="email" placeholder="Enter Email" formik={formik} />
          <TextInput
            label="Phone Number"
            name="number"
            type="tel"
            maxLength={10}
            placeholder="Enter 10-digit Phone Number"
            filterPattern={/[^0-9]/g}
            formik={formik}
          />
          <SelectField
            label="Skill"
            name="skill"
            placeholder="Select a Skill"
            options={skillOptions}
            formik={formik}
          />
          <MultiSelect label="Hobby" name="hobby" options={hobbyOptions} formik={formik} />
          <TextInput
            label="Address"
            name="address"
            placeholder="Enter Address"
            isTextarea
            fullWidth
            formik={formik}
          />
          <TextInput
            label="Password"
            name="password"
            type="password"
            maxLength={10}
            placeholder="8-10 chars (Abcd@123)"
            formik={formik}
          />
          <TextInput
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            maxLength={10}
            placeholder="Type same password"
            formik={formik}
          />

          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "4px",
            }}
          >
            <button
              type="button"
              onClick={() => setPage("login")}
              style={{
                background: "none",
                border: "none",
                color: "#1e3a8a",
                textDecoration: "underline",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              Back to Login
            </button>

            <button type="submit" style={primaryButtonStyle}>
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
