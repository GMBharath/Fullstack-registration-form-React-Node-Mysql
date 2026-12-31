import * as Yup from "yup";

export const getMaxDobString = () => {
  const today = new Date();
  const year = today.getFullYear() - 18;
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const validationSchema = Yup.object({
  firstName: Yup.string().trim().required("First Name is required"),
  lastName: Yup.string().trim().required("Last Name is required"),
  dob: Yup.string()
    .required("Date of Birth is required")
    .test("is-18", "You must be at least 18 years old", (value) => {
      if (!value) return false;
      return value <= getMaxDobString();
    }),
  gender: Yup.string().required("Gender is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Email Address is required"),
  number: Yup.string()
    .length(10, "Must be 10 digits")
    .required("Phone Number is required"),
  skill: Yup.string().required("Skill is required"),
  hobby: Yup.array().min(1, "Select at least one hobby"),
  address: Yup.string().trim().required("Address is required"),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Minimum 8 characters required")
    .max(10, "Maximum 10 characters allowed")
    .matches(/[a-z]/, "At least one lowercase letter (a–z) is required")
    .matches(/[A-Z]/, "At least one uppercase letter (A–Z) is required")
    .matches(/[0-9]/, "At least one number (0–9) is required")
    .matches(
      /[^a-zA-Z0-9]/,
      "At least one special character (@, #, $, %, etc.) is required"
    ),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password")], "Password and Confirm Password must match"),
});

export const loginValidationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Email Address is required"),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Minimum 8 characters required")
    .max(10, "Maximum 10 characters allowed"),
});
