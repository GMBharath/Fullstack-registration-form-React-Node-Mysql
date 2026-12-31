import React, { useState, useRef, useEffect } from "react";
import FormField from "./FormField";
import { inputStyle } from "../utils/styles";

function MultiSelect({ label, name, options, formik }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedIds = formik.values[name];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (id) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    formik.setFieldValue(name, updated);
  };

   const selectedLabels = options
    .filter((opt) => selectedIds.includes(opt.hobby_id))
    .map((opt) => opt.hobby_desc);


  return (
    <div ref={dropdownRef} style={{ position: "relative" }}>
      <FormField label={label} error={formik.errors[name]} touched={formik.touched[name]}>
        <div
          onClick={() => {
            setIsOpen(!isOpen);
            formik.setFieldTouched(name, true);
          }}
          style={{
            ...inputStyle,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          <span
            style={{
              color: selectedLabels.length ? "#111827" : "#6b7280",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              paddingRight: "8px",
            }}
          >
            {selectedLabels.length > 0 ? selectedLabels.join(", ") : `Select ${label}`}
          </span>
          <span style={{ fontSize: "11px", color: "#6b7280" }}>{isOpen ? "▲" : "▼"}</span>
        </div>

        {isOpen && (
          <div
            style={{
              position: "absolute",
              top: "54px",
              left: 0,
              right: 0,
              backgroundColor: "#ffffff",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              zIndex: 10,
              maxHeight: "140px",
              overflowY: "auto",
              padding: "4px 0",
            }}
          >
             {options.map((opt) => (
    <label
      key={opt.hobby_id}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "6px 12px",
        fontSize: "13px",
        cursor: "pointer",
        backgroundColor: selectedIds.includes(opt.hobby_id) ? "#eff6ff" : "transparent",
      }}
    >
      <input
        type="checkbox"
        checked={selectedIds.includes(opt.hobby_id)}
        onChange={() => toggleOption(opt.hobby_id)}
        style={{ accentColor: "#1e3a8a", cursor: "pointer" }}
      />
      {opt.hobby_desc}
    </label>
  ))}

          </div>
        )}
      </FormField>
    </div>
  );
}

export default MultiSelect;
