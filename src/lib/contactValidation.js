export const NAME_MAX_LENGTH = 50;
export const EMAIL_MAX_LENGTH = 80;
export const MOBILE_MAX_LENGTH = 20;
export const MESSAGE_MAX_WORDS = 50;
export const MESSAGE_MAX_LENGTH = 1000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_CHARS_PATTERN = /^[+\d\s\-()]+$/;
const NEWLINE_PATTERN = /[\r\n]/;

function toCleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function countWords(value) {
  const clean = toCleanString(value);
  return clean === "" ? 0 : clean.split(/\s+/).length;
}

export function validateContactFields(input = {}) {
  const values = {
    name: toCleanString(input.name),
    email: toCleanString(input.email),
    mobile: toCleanString(input.mobile),
    message: toCleanString(input.message),
  };

  const errors = {};

  if (values.name.length > NAME_MAX_LENGTH) {
    errors.name = `Name must be ${NAME_MAX_LENGTH} characters or fewer.`;
  } else if (NEWLINE_PATTERN.test(values.name)) {
    errors.name = "Name must be on a single line.";
  }

  if (!values.email) {
    errors.email = "Please enter your email address.";
  } else if (values.email.length > EMAIL_MAX_LENGTH) {
    errors.email = `Email must be ${EMAIL_MAX_LENGTH} characters or fewer.`;
  } else if (NEWLINE_PATTERN.test(values.email) || !EMAIL_PATTERN.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.mobile) {
    errors.mobile = "Please enter your mobile number.";
  } else if (values.mobile.length > MOBILE_MAX_LENGTH) {
    errors.mobile = `Mobile number must be ${MOBILE_MAX_LENGTH} characters or fewer.`;
  } else if (!MOBILE_CHARS_PATTERN.test(values.mobile)) {
    errors.mobile = "Use only digits, spaces, +, -, or parentheses.";
  } else {
    const digitCount = values.mobile.replace(/\D/g, "").length;
    if (digitCount < 7 || digitCount > 15) {
      errors.mobile = "Please enter a valid mobile number (7 to 15 digits).";
    }
  }

  const wordCount = countWords(values.message);
  if (!values.message) {
    errors.message = "Please enter a message.";
  } else if (wordCount > MESSAGE_MAX_WORDS) {
    errors.message = `Message must be ${MESSAGE_MAX_WORDS} words or fewer.`;
  } else if (values.message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  return {
    values,
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
