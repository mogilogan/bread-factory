import Nav from "@/components/Nav";
import "./globals.css";
import Footer from "@/components/Footer";
import Announcement from "@/components/Announcement";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { AnnouncementProvider } from "@/components/AnnouncementContext";
import { fetchAnnouncements } from "@/lib/announcements";

export const metadata = {
  icons: {
    icon: "/assests/logo.png",
  },
};

// Re-checks the announcement sheet at most once a minute (per Next.js's
// fetch cache), rather than on every single page view.
export const revalidate = 60;

const RootLayout = async ({ children }) => {
  const announcements = await fetchAnnouncements();
  // Split one sheet into two separate feeds: popup gets every active row's
  // image, the banner gets every active row's message. A row can supply
  // both, either, or neither.
  const images = announcements.map((a) => a.image).filter(Boolean);
  const messages = announcements.map((a) => a.message).filter(Boolean);

  return (
    <html lang="en">
      <body>
        <AnnouncementProvider images={images}>
          <Nav/>
          <AnnouncementBanner messages={messages} />
          <Announcement />
          {children}
          <Footer/>
        </AnnouncementProvider>
      </body>
    </html>
  );
}

export default RootLayout;