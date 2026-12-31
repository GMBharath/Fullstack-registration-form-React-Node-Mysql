import React, { useEffect, useState } from "react";
import { formatDisplayDate } from "../utils/formHelpers";

const fieldStyle = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "4px",
  paddingBottom: "18px",
};

const labelStyle = {
  fontSize: "12px",
  fontWeight: "600",
  lineHeight: 1.2,
  color: "#111827",
  margin: 0,
};

const inputStyle = {
  width: "100%",
  height: "38px",
  padding: "6px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "13px",
  color: "#111827",
  backgroundColor: "#ffffff",
  boxSizing: "border-box",
};

const errorTextStyle = {
  position: "absolute",
  left: 0,
  bottom: "2px",
  color: "#dc2626",
  fontSize: "11px",
  lineHeight: "14px",
  whiteSpace: "nowrap",
  margin: 0,
};

const reqStar = <span style={{ color: "#dc2626" }}>*</span>;

function EditUserPage({ selectedUser, onCancel, onSaveSuccess, onLogout }) {
  const [skillOptions, setSkillOptions] = useState([]);
  const [hobbyOptions, setHobbyOptions] = useState([]);
  const [hobbyOpen, setHobbyOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const initialHobbies = String(selectedUser.hobby || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const [formData, setFormData] = useState({
    first_name: selectedUser.first_name || "",
    last_name: selectedUser.last_name || "",
    dob: selectedUser.dob ? String(selectedUser.dob).slice(0, 10) : "",
    gender: String(selectedUser.gender || "M").trim().slice(0, 1).toUpperCase(),
    email: selectedUser.email || "",
    phone_number: selectedUser.phone_number || "",
    skill: selectedUser.skill || "",
    hobby: initialHobbies,
    address: selectedUser.address || "",
  });

  useEffect(() => {
    fetch("http://localhost:5000/api/skill")
      .then((res) => res.json())
      .then((data) => setSkillOptions(Array.isArray(data) ? data : []))
      .catch(() => {});

    fetch("http://localhost:5000/api/hobby")
      .then((res) => res.json())
      .then((data) => setHobbyOptions(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "first_name" || name === "last_name") {
      value = value.replace(/[^a-zA-Z]/g, "");
    } else if (name === "phone_number") {
      value = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const toggleHobby = (desc) => {
    setFormData((prev) => {
      const exists = prev.hobby.includes(desc);
      const next = exists
        ? prev.hobby.filter((h) => h !== desc)
        : [...prev.hobby, desc];
      return { ...prev, hobby: next };
    });
    setFieldErrors((prev) => ({ ...prev, hobby: "" }));
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.first_name.trim()) {
      errs.first_name = "First Name is required";
    } else if (!/^[a-zA-Z]+$/.test(formData.first_name)) {
      errs.first_name = "Letters only";
    }

    if (!formData.last_name.trim()) {
      errs.last_name = "Last Name is required";
    } else if (!/^[a-zA-Z]+$/.test(formData.last_name)) {
      errs.last_name = "Letters only";
    }

    if (!formData.dob) errs.dob = "Date Of Birth is required";
    if (!formData.gender) errs.gender = "Gender is required";

    if (!formData.email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Enter a valid email address";
    }

    if (!/^\d{10}$/.test(formData.phone_number)) {
      errs.phone_number = "Phone number must be exactly 10 digits";
    }

    if (!formData.skill) errs.skill = "Skill is required";
    if (formData.hobby.length === 0) errs.hobby = "Select at least one hobby";
    if (!formData.address.trim()) errs.address = "Address is required";

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    setError("");

    const payload = {
      ...formData,
      hobby: formData.hobby.join(", "),
    };

    const sendUpdate = (token) =>
      fetch(`http://localhost:5000/api/users/${selectedUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

    try {
      let token = localStorage.getItem("token");
      let res = await sendUpdate(token);

      if (res.status === 401) {
        const refreshRes = await fetch("http://localhost:5000/api/refresh", {
          method: "POST",
          credentials: "include",
        });

        if (!refreshRes.ok) {
          localStorage.removeItem("token");
          throw new Error("Session expired. Please log in again.");
        }

        const refreshData = await refreshRes.json();
        token = refreshData.token;
        localStorage.setItem("token", token);
        res = await sendUpdate(token);
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(`${res.status}: ${data.error || res.statusText}`);
      }

      onSaveSuccess(data.user || { ...selectedUser, ...payload });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const displayDob = formData.dob
    ? formatDisplayDate(formData.dob).replace(/\b0(\d),/, "$1,")
    : "Select Date";

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        minHeight: "100vh",
        margin: 0,
        backgroundColor: "#f3f4f6",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <aside
        style={{
          width: "220px",
          flexShrink: 0,
          backgroundColor: "#1e3a8a",
          color: "#ffffff",
          padding: "24px 16px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{
            width: "100%",
            padding: "10px 14px",
            border: "none",
            borderRadius: "6px",
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: "600",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          Employee Details
        </button>
      </aside>

      <main
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: "100vh",
          padding: "24px 32px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
            style={{
              height: "36px",
              minWidth: "40px",
              padding: "0 12px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              backgroundColor: "#ffffff",
              color: "#1e3a8a",
              fontSize: "16px",
              fontWeight: "600",
              lineHeight: 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            ➜]
          </button>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "28px 32px",
              boxSizing: "border-box",
            }}
          >
            <h2
              style={{
                margin: "0 0 20px",
                textAlign: "left",
                fontSize: "20px",
                fontWeight: "700",
                color: "#111827",
              }}
            >
              Edit Employee
            </h2>

            {error && (
              <p style={{ color: "#dc2626", fontSize: "13px", margin: "0 0 14px" }}>
                {error}
              </p>
            )}

            <form
              noValidate
              onSubmit={handleSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                alignItems: "start",
                gap: "12px 24px",
              }}
            >
              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="first_name">
                  First Name {reqStar}
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  style={inputStyle}
                />
                {fieldErrors.first_name && (
                  <span style={errorTextStyle}>{fieldErrors.first_name}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="last_name">
                  Last Name {reqStar}
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  style={inputStyle}
                />
                {fieldErrors.last_name && (
                  <span style={errorTextStyle}>{fieldErrors.last_name}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="dob">
                  Date Of Birth {reqStar}
                </label>
                {showDatePicker ? (
                  <input
                    id="dob"
                    name="dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleChange}
                    onBlur={() => setShowDatePicker(false)}
                    autoFocus
                    style={inputStyle}
                  />
                ) : (
                  <button
                    id="dob"
                    type="button"
                    onClick={() => setShowDatePicker(true)}
                    style={{
                      ...inputStyle,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span>{displayDob}</span>
                    <span>📅</span>
                  </button>
                )}
                {fieldErrors.dob && (
                  <span style={errorTextStyle}>{fieldErrors.dob}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <span style={labelStyle}>Gender {reqStar}</span>
                <div
                  style={{
                    height: "38px",
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                    fontSize: "13px",
                    color: "#111827",
                  }}
                >
                  <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <input
                      type="radio"
                      name="gender"
                      value="F"
                      checked={formData.gender === "F"}
                      onChange={handleChange}
                    />
                    Female
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <input
                      type="radio"
                      name="gender"
                      value="M"
                      checked={formData.gender === "M"}
                      onChange={handleChange}
                    />
                    Male
                  </label>
                </div>
                {fieldErrors.gender && (
                  <span style={errorTextStyle}>{fieldErrors.gender}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="email">
                  Email Address {reqStar}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  style={inputStyle}
                />
                {fieldErrors.email && (
                  <span style={errorTextStyle}>{fieldErrors.email}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="phone_number">
                  Phone Number {reqStar}
                </label>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  maxLength={10}
                  value={formData.phone_number}
                  onChange={handleChange}
                  style={inputStyle}
                />
                {fieldErrors.phone_number && (
                  <span style={errorTextStyle}>{fieldErrors.phone_number}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle} htmlFor="skill">
                  Skill {reqStar}
                </label>
                <select
                  id="skill"
                  name="skill"
                  value={formData.skill}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="">Select a Skill</option>
                  {skillOptions.map((item) => (
                    <option key={item.skill_id} value={item.skill_desc}>
                      {item.skill_desc}
                    </option>
                  ))}
                </select>
                {fieldErrors.skill && (
                  <span style={errorTextStyle}>{fieldErrors.skill}</span>
                )}
              </div>

              <div style={fieldStyle}>
                <span style={labelStyle}>Hobby {reqStar}</span>
                <button
                  type="button"
                  onClick={() => setHobbyOpen((prev) => !prev)}
                  style={{
                    ...inputStyle,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formData.hobby.length > 0
                      ? formData.hobby.join(", ")
                      : "Select Hobby"}
                  </span>
                  <span>▾</span>
                </button>

                {hobbyOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "60px",
                      left: 0,
                      right: 0,
                      backgroundColor: "#ffffff",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      padding: "6px 10px",
                      zIndex: 20,
                      maxHeight: "150px",
                      overflowY: "auto",
                      boxShadow: "0 4px 10px rgba(0, 0, 0, 0.08)",
                    }}
                  >
                    {hobbyOptions.map((item) => (
                      <label
                        key={item.hobby_id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "4px 0",
                          fontSize: "13px",
                          color: "#111827",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.hobby.includes(item.hobby_desc)}
                          onChange={() => toggleHobby(item.hobby_desc)}
                        />
                        {item.hobby_desc}
                      </label>
                    ))}
                  </div>
                )}
                {fieldErrors.hobby && (
                  <span style={errorTextStyle}>{fieldErrors.hobby}</span>
                )}
              </div>

              <div style={{ ...fieldStyle, gridColumn: "1 / -1" }}>
                <label style={labelStyle} htmlFor="address">
                  Address {reqStar}
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={2}
                  value={formData.address}
                  onChange={handleChange}
                  style={{
                    ...inputStyle,
                    height: "auto",
                    padding: "8px 12px",
                    resize: "vertical",
                    fontFamily: "inherit",
                  }}
                />
                {fieldErrors.address && (
                  <span style={errorTextStyle}>{fieldErrors.address}</span>
                )}
              </div>

              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: "10px",
                  marginTop: "6px",
                }}
              >
                <button
                  type="button"
                  onClick={onCancel}
                  style={{
                    height: "36px",
                    padding: "0 18px",
                    borderRadius: "6px",
                    border: "1px solid #d1d5db",
                    backgroundColor: "#ffffff",
                    color: "#374151",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    height: "36px",
                    padding: "0 22px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#1e3a8a",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default EditUserPage;
