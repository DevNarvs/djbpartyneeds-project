export function validateEmail(email: string): string | null {
  if (!email) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Invalid email address";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 8)
    return "Password must be at least 8 characters long";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number";
  return null;
}

export function validateFullName(name: string): string | null {
  if (!name) return "Full name is required";
  if (name.trim().length < 2)
    return "Full name must be at least 2 characters";
  return null;
}

export function validatePhone(phone: string): string | null {
  if (!phone) return "Phone number is required";
  const cleaned = phone.replace(/[\s\-()]/g, "");
  if (cleaned.length < 7) return "Phone number is too short";
  return null;
}

export function validateAddress(address: string): string | null {
  if (!address) return "Address is required";
  if (address.trim().length < 5)
    return "Please enter a complete address";
  return null;
}
