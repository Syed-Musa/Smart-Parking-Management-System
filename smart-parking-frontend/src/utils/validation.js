const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@#$%^&+=]{8,15}$/;

export function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value ?? "").trim());
}

export function isValidPhone(value) {
  return PHONE_REGEX.test(String(value ?? "").trim());
}

export function isValidPassword(value) {
  return PASSWORD_REGEX.test(String(value ?? ""));
}

export function validateLogin(values) {
  const errors = {};
  const email = values.email?.trim() ?? "";
  const password = values.password ?? "";

  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!password) {
    errors.password = "Password is required";
  }

  return errors;
}

export function validateRegister(values) {
  const errors = {};
  const name = values.name?.trim() ?? "";
  const email = values.email?.trim() ?? "";
  const phone = values.phone?.trim() ?? "";
  const password = values.password ?? "";
  const confirmPassword = values.confirmPassword ?? "";

  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 3 || name.length > 50) {
    errors.name = "Name must be between 3 and 50 characters";
  }

  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Invalid email format";
  }

  if (!phone) {
    errors.phone = "Phone number is required";
  } else if (!isValidPhone(phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8 || password.length > 15) {
    errors.password = "Password must be between 8 and 15 characters";
  } else if (!isValidPassword(password)) {
    errors.password =
      "Use letters, numbers, and optional special characters (@#$%^&+=)";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (!values.roleId) {
    errors.roleId = "Select an account type";
  }

  return errors;
}

export function getPasswordChecks(password) {
  const value = password ?? "";
  return [
    { id: "length", label: "8–15 characters", met: value.length >= 8 && value.length <= 15 },
    { id: "letter", label: "At least one letter", met: /[A-Za-z]/.test(value) },
    { id: "number", label: "At least one number", met: /\d/.test(value) },
    { id: "pattern", label: "Valid characters only", met: !value || PASSWORD_REGEX.test(value) },
  ];
}
