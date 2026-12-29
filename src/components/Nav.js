"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/available", label: "Our Products" },
  { href: "/catalog", label: "Cake Catalog" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact Us" },
];
const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    let lastY = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 100);
      setHidden(y > lastY && y > 100);
      lastY = y;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      id="mynav"
      className={`sticky top-0 z-10 border-b-[3px] border-[#c56517] bg-[#fff5e4] transition-all duration-300 focus-within:translate-y-0 ${
        scrolled ? "shadow-[0_6px_20px_rgba(197,101,23,0.2)]" : ""
      } ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}
    >
      <nav className="flex h-20 w-full items-center justify-between px-4 lg:px-6">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
          <Image src="/assests/logo.png" alt="Bread Factory logo" width={56} height={56} />
          {!isHome && (
            <span className="whitespace-nowrap font-blackadder text-3xl text-[#c56517] sm:text-4xl">
              Bread Factory
            </span>
          )}
        </Link>

        <ul className="hidden gap-3 md:flex">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`block rounded-full border px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 ${
                  pathname === href
                    ? "border-[#a8520f] bg-[#a8520f] text-white"
                    : "border-transparent text-[#3b1f12] hover:border-[#c56517] hover:text-[#a8520f]"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </nav>

      {open && (
        <ul className="absolute left-0 top-full w-full border-b-[3px] border-[#c56517] bg-[#fff5e4] px-4 py-3 shadow-lg md:hidden">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={`block rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.12em] ${
                  pathname === href ? "bg-[#a8520f] text-white" : "text-[#3b1f12]"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
};

export default Nav;