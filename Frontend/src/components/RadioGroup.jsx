import React from "react";
import FormField from "./FormField";

function RadioGroup({ label, name, options, formik }) {
  return (
    <FormField label={label} error={formik.errors[name]} touched={formik.touched[name]}>
      <div style={{ height: "34px", display: "flex", alignItems: "center", gap: "24px" }}>
        {options.map((opt) => (
          <label
            key={opt.gender_id}
            htmlFor={opt.gender_id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
              fontSize: "13px",
              color: "#111827",
            }}
          >
            <input
              id={opt.gender_id}
              type="radio"
              name={name}
              value={opt.gender_id}
              checked={formik.values[name] === opt.gender_id}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              style={{ margin: 0, accentColor: "#1e3a8a", cursor: "pointer" }}
            />
            {opt.gender_desc}
          </label>
        ))}
      </div>
    </FormField>
  );
}

export default RadioGroup;
