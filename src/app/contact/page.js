
"use client";

import { useState } from "react";

export default function Contact() {
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);

    try {
      const response = await fetch("/api/contact", {
        method: "post",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.log("Error Response:", {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Response status: ${response.status}`);
      }

      const responseData = await response.json();
      console.log(responseData["message"]);

      alert("Message successfully sent");
      event.target.reset();
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("Error, please try resubmitting the form");
    }
  }

  return (
    <main className="flex min-h-[90vh] flex-col items-center">
      <form onSubmit={handleSubmit} className="mt-8 mb-2 w-80">
        <div className="mb-4">
          <div className="grid grid-cols-1 gap-4">

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-name">
                Name:
              </label>
              <input
                className="w-full h-12 rounded-xl border p-3 border-[#c56517] bg-white"
                id="form-name"
                autoComplete="name"
                maxLength={50}
                name="name"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-email">
                Email:
              </label>
              <input
                id="form-email"
                required
                autoComplete="email"
                maxLength={80}
                name="email"
                type="email"
                className="w-full h-12 rounded-xl border p-3 border-[#c56517] bg-white"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-2" htmlFor="form-mobile">
                Mobile Number:
              </label>
              <input
                id="form-mobile"
                required
                autoComplete="mobile"
                maxLength={80}
                name="mobile"
                type="number"
                className="w-full h-12 rounded-xl border p-3 border-[#c56517] bg-white"
              />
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
                value={message}
                placeholder="Enter your message (maximum 50 words)"
                onChange={(e) => {
                  const words = e.target.value.trim().split(/\s+/);

                  if (
                    e.target.value.trim() === "" ||
                    words.length <= 50
                  ) {
                    setMessage(e.target.value);
                  }
                }}
                className="w-full rounded-xl border p-3 border-[#c56517] bg-white"
              />

              <p className="text-right text-sm text-gray-500 mt-1">
                {message.trim() === ""
                  ? 0
                  : message.trim().split(/\s+/).length}
                /50 words
              </p>
            </div>

          </div>
        </div>

        <button
          className="w-full h-12 rounded bg-[#a8520f] hover:bg-[#8a4310] text-white"
          type="submit"
        >
          Send
        </button>
      </form>
    </main>
  );
}
