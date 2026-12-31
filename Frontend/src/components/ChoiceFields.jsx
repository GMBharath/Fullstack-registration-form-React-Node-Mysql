import React from "react";
import FormField from "./FormField";
import { inputStyle } from "../utils/styles";

export function RadioGroup({ label, name, options, formik }) {
  return (
    <FormField label={label} error={formik.errors[name]} touched={formik.touched[name]}>
      <div style={{ height: "34px", display: "flex", alignItems: "center", gap: "24px" }}>
        {options.map((opt) => (
          <label
            key={opt}
            htmlFor={opt}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
              fontSize: "13px",
              color: "#111827",
              textTransform: "capitalize",
            }}
          >
            <input
              id={opt}
              type="radio"
              name={name}
              value={opt}
              checked={formik.values[name] === opt}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              style={{ margin: 0, accentColor: "#1e3a8a", cursor: "pointer" }}
            />
            {opt}
          </label>
        ))}
      </div>
    </FormField>
  );
}

export function SelectField({ label, name, options, placeholder, formik }) {
  return (
    <FormField label={label} htmlFor={name} error={formik.errors[name]} touched={formik.touched[name]}>
      <select
        id={name}
        name={name}
        style={inputStyle}
        value={formik.values[name]}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </FormField>
  );
}
