import Image from "next/image";

const MAPS_URL = "https://maps.app.goo.gl/PFHt3rXaH7k7LeLr7";
const WHAT3WORDS_URL = "https://what3words.com/navy.zeal.relations";

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 12 2.5a7 7 0 0 1 7 7C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.3" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
    <path d="M7 17 17 7" />
    <path d="M7 7h10v10" />
  </svg>
);

const Location = () => {
  return (
    <main className="mx-auto min-h-[90vh] max-w-5xl px-4 py-10">
      <h1 className="text-center font-blackadder text-6xl text-[#c56517]">Find Us</h1>
      <p className="mx-auto mt-3 max-w-md text-center text-[#8a6a45]">
        Your nearest stop for fresh bakes and warm welcomes.
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-2 md:items-start">
        {/* Video card: tap/click opens Google Maps */}
        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group block overflow-hidden rounded-3xl border border-[#f5dfba] bg-black shadow-[0_10px_24px_-12px_rgba(138,67,16,0.35)] transition-all duration-300 hover:-translate-y-1"
        >
          <div className="relative aspect-square w-full sm:aspect-video">
            <video className="h-full w-full object-cover" loop preload="none" muted autoPlay playsInline>
              <source src="/assests/video/rotate Bread.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="flex items-center justify-between gap-2 bg-[#fff5e4] px-5 py-3.5">
            <span className="font-semibold text-[#4a2414]">Tap to open in Google Maps</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#a8520f] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowIcon />
            </span>
          </div>
        </a>

        {/* Address + what3words card */}
        <section className="rounded-3xl border border-[#f5dfba] bg-[#fff5e4] p-6 shadow-md sm:p-8">
          <h2 className="font-pacifico text-2xl text-[#4a2414]">Our address</h2>

          <div className="mt-4 flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fdeacb] text-[#a8520f]">
              <PinIcon />
            </span>
            <p className="text-[#4a2414]">
              Rs.No. 160/25, 160/26, Gundusalai, Salai St.,
              Moolakulam Oulgaret, Puducherry&nbsp;–&nbsp;605010.
            </p>
          </div>

          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#a8520f] font-semibold text-white transition-colors hover:bg-[#8a4310]"
          >
            Get Directions
            <ArrowIcon />
          </a>

          <a
            href={WHAT3WORDS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center gap-3 rounded-2xl border border-[#f5dfba] bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <Image alt="what3words" src="/assests/what3words.png" width={28} height={28} className="shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs text-gray-600">what3words</span>
              <span className="block break-words font-semibold text-[#4a2414]">navy.zeal.relations</span>
            </span>
          </a>
        </section>
      </div>
    </main>
  );
};

export default Location;