"use client";
import { createContext, useContext, useEffect, useState } from "react";

// Shares the announcement popup's open/closed state between Nav (which adds
// a button to reopen it) and Announcement (which renders the popup itself).
// Needed because layout.js is a server component and can't hold state
// itself -- this client-only provider sits between them instead.
const AnnouncementContext = createContext(null);

export const AnnouncementProvider = ({ images, children }) => {
  const [open, setOpen] = useState(false);

  // Auto-open once on load, same as Announcement.js used to do internally.
  useEffect(() => {
    if (images && images.length > 0) {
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