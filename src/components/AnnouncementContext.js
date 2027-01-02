"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";

// Shares the announcement popup's open/closed state between Nav (which adds
// a button to reopen it) and Announcement (which renders the popup itself).
// Needed because layout.js is a server component and can't hold state
// itself -- this client-only provider sits between them instead.
const AnnouncementContext = createContext(null);

export const AnnouncementProvider = ({ images, children }) => {
  const [open, setOpen] = useState(false);

  // Auto-open once on load, same as Announcement.js used to do internally.
  //
  // IMPORTANT: this must only fire once per real page load, not once per
  // render. Pages like /catalog and /available poll router.refresh() every
  // few seconds, which re-runs the root layout's server-side fetch and hands
  // this provider a brand-new `images` array (new reference, same or
  // different content) on every tick. If this effect depended on `images`
  // directly, that new reference alone would retrigger it and reopen the
  // popup every refresh cycle -- which is exactly the "popup keeps reopening
  // every 60s" bug. A ref survives those re-renders (this provider isn't
  // remounted by router.refresh()/client navigation, only by an actual full
  // page reload), so it reliably gates this to "once per mount".
  const hasAutoOpened = useRef(false);
  useEffect(() => {
    if (!hasAutoOpened.current && images && images.length > 0) {
      hasAutoOpened.current = true;
      setOpen(true);
    }
  }, [images]);

  return (
    <AnnouncementContext.Provider
      value={{ images, open, openAnnouncement: () => setOpen(true), closeAnnouncement: () => setOpen(false) }}
    >
      {children}
    </AnnouncementContext.Provider>
  );
};

export const useAnnouncement = () => useContext(AnnouncementContext);

export default AnnouncementContext;