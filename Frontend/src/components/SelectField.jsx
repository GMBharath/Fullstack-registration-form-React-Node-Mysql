import React from "react";
import FormField from "./FormField";
import { inputStyle } from "../utils/styles";

function SelectField({ label, name, options, placeholder, formik }) {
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
          <option key={opt.skill_id} value={opt.skill_id}>
            {opt.skill_desc}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export default SelectField;
