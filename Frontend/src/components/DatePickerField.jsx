import React, { useRef } from "react";
import FormField from "./FormField";
import { inputStyle } from "../utils/styles";
import { formatDisplayDate, getMaxDobString } from "../utils/formHelpers";

function DatePickerField({ label, name, formik }) {
  const inputRef = useRef(null);
  const value = formik.values[name];

  return (
    <FormField label={label} htmlFor={name} error={formik.errors[name]} touched={formik.touched[name]}>
      <div
        onClick={() => inputRef.current?.showPicker?.()}
        style={{
          ...inputStyle,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
        }}
      >
        <span style={{ color: value ? "#111827" : "#6b7280" }}>
          {value ? formatDisplayDate(value) : "Select Date"}
        </span>
        <span style={{ fontSize: "13px", color: "#6b7280" }}>📅</span>
        <input
          ref={inputRef}
          id={name}
          name={name}
          type="date"
          max={getMaxDobString()}
          value={value}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }}
        />
      </div>
    </FormField>
  );
}

export default DatePickerField;
