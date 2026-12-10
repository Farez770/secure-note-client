// validation: small helpers shared by the login and signup forms.

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value) {
  const name = value.trim();

  if (!name) {
    return "Full name is required.";
  }

  if (name.length < 2) {
    return "Enter your full name.";
  }

  return "";
}

export function validateEmail(value) {
  if (!value.trim()) {
    return "Email is required.";
  }

  if (!emailPattern.test(value)) {
    return "Enter a valid email address.";
  }

  return "";
}

export function validatePassword(value) {
  if (!value) {
    return "Password is required.";
  }

  if (value.length < 8) {
    return "Password must be at least 8 characters.";
  }

  return "";
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return "Please confirm your password.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
}

export function getPasswordStrength(password) {
  if (!password) {
    return 0;
  }

  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  return Math.min(score, 4);
}
