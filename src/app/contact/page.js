
"use client";

import { useState } from "react";
import {
  EMAIL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  MESSAGE_MAX_WORDS,
  MOBILE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  countWords,
  validateContactFields,
} from "@/lib/contactValidation";

const INITIAL_VALUES = {
  name: "",
  email: "",
  mobile: "",
  message: "",
};

const FIELD_ORDER = ["name", "email", "mobile", "message"];

export default function Contact() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wordCount = countWords(values.message);
  const isOverWordLimit = wordCount > MESSAGE_MAX_WORDS;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (status) {
      setStatus(null);
    }
  }

  function focusFirstError(validationErrors) {
    const firstField = FIELD_ORDER.find((field) => validationErrors[field]);
    if (firstField) {
      document.getElementById(`form-${firstField}`)?.focus();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const { values: cleanValues, errors: validationErrors, isValid } =
      validateContactFields(values);

    if (!isValid) {
      setErrors(validationErrors);
      setStatus({
        type: "error",
        message: "Please fix the highlighted fields before sending.",
      });
      focusFirstError(validationErrors);
      return;
    }

    setErrors({});
    setStatus(null);
    setIsSubmitting(true);

    const formData = new FormData();
    Object.entries(cleanValues).forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      let responseData = null;
      try {
        responseData = await response.json();
      } catch {
        responseData = null;
      }

      if (!response.ok) {
        if (responseData?.errors && typeof responseData.errors === "object") {
          setErrors(responseData.errors);
          focusFirstError(responseData.errors);
        }

        setStatus({
          type: "error",
          message:
            responseData?.message ||
            "Unable to send your message right now. Please try again later.",
        });
        return;
      }

      setStatus({
        type: "success",
        message:
          responseData?.message ||
          "Message successfully sent! We'll get back to you soon.",
      });
      setValues(INITIAL_VALUES);
      setErrors({});
    } catch (err) {
      console.error("Contact form submission failed:", err);
      setStatus({
        type: "error",
        message:
          "Network error: could not reach the server. Please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function inputClassName(field) {
    const borderClass = errors[field]
      ? "border-red-600 focus:ring-red-200"
      : "border-[#c56517] focus:ring-[#c56517]/30";
    return `w-full rounded-xl border p-3 bg-white focus:outline-none focus:ring-2 ${borderClass}`;
  }

  return (
    <main className="flex min-h-[90vh] flex-col items-center px-4">
      <form onSubmit={handleSubmit} noValidate className="mt-8 mb-8 w-full max-w-sm">
        {status && (
          <div
            role={status.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
              status.type === "error"
                ? "border-red-300 bg-red-50 text-red-800"
                : "border-green-300 bg-green-50 text-green-800"
            }`}
          >
            {status.message}
          </div>
        )}

        <div className="mb-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-name">
                Name:
              </label>
              <input
                className={`${inputClassName("name")} h-12`}
                id="form-name"
                autoComplete="name"
                maxLength={NAME_MAX_LENGTH}
                name="name"
                value={values.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "error-name" : undefined}
              />
              {errors.name && (
                <p id="error-name" className="mt-1 text-sm text-red-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-email">
                Email:
              </label>
              <input
                id="form-email"
                required
                autoComplete="email"
                maxLength={EMAIL_MAX_LENGTH}
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "error-email" : undefined}
                className={`${inputClassName("email")} h-12`}
              />
              {errors.email && (
                <p id="error-email" className="mt-1 text-sm text-red-700">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-mobile">
                Mobile Number:
              </label>
              <input
                id="form-mobile"
                required
                autoComplete="tel"
                inputMode="tel"
                maxLength={MOBILE_MAX_LENGTH}
                name="mobile"
                type="tel"
                placeholder="+91 98765 43210"
                value={values.mobile}
                onChange={handleChange}
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={errors.mobile ? "error-mobile" : undefined}
                className={`${inputClassName("mobile")} h-12`}
              />
              {errors.mobile && (
                <p id="error-mobile" className="mt-1 text-sm text-red-700">
                  {errors.mobile}
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-message">
                Message:
              </label>
              <textarea
                id="form-message"
                required
                name="message"
                rows={5}
                maxLength={MESSAGE_MAX_LENGTH}
                value={values.message}
                placeholder={`Enter your message (maximum ${MESSAGE_MAX_WORDS} words)`}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message) || isOverWordLimit}
                aria-describedby={
                  errors.message ? "error-message message-count" : "message-count"
                }
                className={inputClassName("message")}
              />

              <div className="mt-1 flex items-start justify-between gap-2">
                {errors.message ? (
                  <p id="error-message" className="text-sm text-red-700">
                    {errors.message}
                  </p>
                ) : (
                  <span />
                )}
                <p
                  id="message-count"
                  className={`shrink-0 text-sm ${
                    isOverWordLimit ? "text-red-700 font-medium" : "text-gray-500"
                  }`}
                >
                  {wordCount}/{MESSAGE_MAX_WORDS} words
                </p>
              </div>
            </div>
          </div>
        </div>

        <button
          className="w-full h-12 rounded bg-[#a8520f] hover:bg-[#8a4310] text-white disabled:opacity-60 disabled:cursor-not-allowed"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Send"}
        </button>
      </form>
    </main>
  );
}
