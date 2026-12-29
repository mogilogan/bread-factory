"use client";

import { useState } from "react";

const socials = [
  {
    name: "WhatsApp",
    handle: "+91 99434 90921",
    href: "https://wa.me/919943490921",
    bg: "#25D366",
    icon: (
      <>
        <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" />
        <path d="M9 8c0 4 3 7 7 7l1-2-2.5-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1L10.500 7z" />
      </>
    ),
  },
  {
    name: "Instagram",
    handle: "@breadfactorypondy",
    href: "https://www.instagram.com/breadfactorypondy",
    bg: "linear-gradient(45deg, #FA7E1E, #D62976, #962FBF)",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.500" r="0.6" />
      </>
    ),
  },
  {
    name: "Facebook",
    handle: "Bread Factory",
    href: "https://www.facebook.com/share/1Au6p5hg3S/",
    bg: "#1877F2",
    icon: <path d="M15 4h-1.5A3.5 3.5 0 0 0 10 7.500V10H7.500v3.500H10V21h3.500v-7.500H16l.5-3.500h-3V8c0-.6.4-1 1-1H15z" />,
  },
  {
    name: "Email",
    handle: "thebreadfactory@yahoo.com",
    href: "mailto:thebreadfactory@yahoo.com",
    bg: "#EA4335",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M4 7l8 6 8-6" />
      </>
    ),
  },
];

const field = "w-full rounded-xl border border-[#c56517] bg-white p-3";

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

  const wordCount = message.trim() === "" ? 0 : message.trim().split(/\s+/).length;

  return (
    <main className="mx-auto min-h-[90vh] max-w-5xl px-4 py-10">
      <h1 className="text-center font-blackadder text-6xl text-[#c56517]">Contact Us</h1>

      <div className="mt-10 grid items-start gap-10 md:grid-cols-2">
        

        {/* Message form */}
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-[#f5dfba] bg-[#fff5e4] p-6 shadow-md">
          <h2 className="font-pacifico text-2xl text-[#4a2414]">Send a message</h2>

          <label className="block">
            Name:
            <input className={`${field} mt-2`} autoComplete="name" maxLength={50} name="name" />
          </label>

          <label className="block">
            Email:
            <input className={`${field} mt-2`} required autoComplete="email" maxLength={80} name="email" type="email" />
          </label>

          <label className="block">
            Mobile Number:
            <input className={`${field} mt-2`} required autoComplete="mobile" maxLength={80} name="mobile" type="number" />
          </label>

          <label className="block">
            Message:
            <textarea
              className={`${field} mt-2`}
              required
              name="message"
              rows={5}
              value={message}
              placeholder="Enter your message (maximum 50 words)"
              onChange={(e) => {
                if (e.target.value.trim().split(/\s+/).length <= 50) {
                  setMessage(e.target.value);
                }
              }}
            />
          </label>
          <p className="!mt-1 text-right text-sm text-gray-500">{wordCount}/50 words</p>

          <button className="h-12 w-full cursor-pointer rounded-full bg-[#a8520f] font-semibold text-white hover:bg-[#8a4310]" type="submit">
            Send
          </button>
        </form>
        {/* Social media handles */}
        <section>
          <h2 className="mb-4 font-pacifico text-2xl text-[#4a2414]">Find us here</h2>
          <ul className="space-y-4">
            {socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-[#f5dfba] bg-[#fff5e4] p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ background: social.bg }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
                      {social.icon}
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-gray-600">{social.name}</span>
                    <span className="block break-words font-semibold text-[#4a2414]">{social.handle}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}