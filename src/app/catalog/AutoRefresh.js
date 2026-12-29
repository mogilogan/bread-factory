"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Calling router.refresh() re-runs the current route's server component
// (CatalogPage below) without a full page reload or losing client state like
// scroll position — so the sheet fetch in page.js runs again on this timer.
export default function AutoRefresh({ seconds }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);

  return null;
}