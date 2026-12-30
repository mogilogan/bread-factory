"use client";
import React, { useState } from "react";
import Cart, { rupees, isValidPickup, PickupInput } from "./Cart";

const MAX_KG = 10;

const kgNumber = (kg) => `${Math.floor(kg) || ""}${{ 0.25: "¼", 0.5: "½" }[kg % 1] || ""}`;
const kgLabel = (kg) => `${kgNumber(kg)} kg`;

// Reads "1.5", "1 1/2", "11/2" or "1½"
const parseKg = (text) =>
  text
    .replace(/kg/i, "")
    .replace("½", " 1/2")
    .trim()
    .replace(/^(\d+)([13]\/[24])$/, "$1 $2")
    .split(/\s+/)
    .reduce((sum, part) => {
      const [a, b = 1] = part.split("/");
      return sum + Number(a) / Number(b);
    }, 0);

// Nearest allowed weight: minimum ½ kg, then steps of ½
const snapKg = (v) => Math.min(MAX_KG, Math.max(0.5, Math.round(v * 2) / 2));

// Price for any weight, from the cake's ½ kg and 1 kg menu prices.
// Up to 1 kg, the price is interpolated between the ½ kg and 1 kg menu prices, so it
// matches the menu exactly at both points. Beyond 1 kg, it's simply fullPrice x kg.
// If there is no ½ kg price on the menu, fullPrice is used as a flat per-kg rate throughout.
const priceFor = (cake, kg) => {
  if (!cake.fullPrice) return 0;
  if (cake.halfPrice == null) return Math.round(cake.fullPrice * kg);
  if (kg <= 1) return Math.round(cake.halfPrice + (kg - 0.5) * 2 * (cake.fullPrice - cake.halfPrice));
  return Math.round(cake.fullPrice * kg);
};

const CakeArt = ({ color }) => (
  <svg viewBox="0 0 320 220" aria-hidden="true" className="h-full w-full transition-transform duration-300 group-hover:scale-105">
    <ellipse cx="160" cy="184" rx="118" ry="20" fill="#fff" stroke="#ecd3aa" strokeWidth="2" />
    <path d="M75 88V170C75 184 113 194 160 194S245 184 245 170V88Z" fill="#f3c783" />
    <path d="M75 140C75 154 113 164 160 164S245 154 245 140V150C245 164 207 174 160 174S75 164 75 150Z" fill={color} />
    <path
      fill={color}
      d="M75 88C75 58 245 58 245 88V112Q240 122 233 112Q228 104 222 112L220 126Q213 138 207 126L204 114Q195 106 188 116L186 134Q178 147 171 134L168 118Q158 110 150 120L148 128Q140 140 133 128L130 116Q122 106 114 114L112 132Q105 144 98 132L95 112Q88 104 82 112Q76 118 75 106Z"
    />
    <ellipse cx="160" cy="84" rx="72" ry="15" fill="#fff" opacity="0.18" />
    {[[108, 82], [132, 74], [188, 74], [212, 82]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="11" fill="#fffaf0" stroke="#ecd3aa" />
    ))}
    <path d="M160 68Q164 48 178 44" fill="none" stroke="#5b7a2b" strokeWidth="3" strokeLinecap="round" />
    <circle cx="160" cy="76" r="14" fill="#c4162c" />
    <circle cx="155" cy="71" r="4" fill="#ff9a9a" />
  </svg>
);

const WeightPicker = ({ kg, onChange }) => {
  const [draft, setDraft] = useState(null);

  const commit = () => {
    const value = draft === null ? 0 : parseKg(draft);
    if (value > 0) onChange(snapKg(value));
    setDraft(null);
  };

  return (
    <div className="mt-5 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onChange(kg - 0.5)}
        disabled={kg <= 0.5}
        aria-label="Decrease weight"
        className="h-11 w-11 cursor-pointer rounded-full border border-[#c56517] bg-white text-2xl font-semibold text-[#a8520f] disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <label className="flex items-center gap-1 text-xl font-semibold text-[#4a2414]">
        <input
          value={draft ?? kgNumber(kg)}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          aria-label="Weight in kg"
          className="w-20 rounded-xl border border-[#f5dfba] bg-white py-2 text-center"
        />
        kg
      </label>
      <button
        type="button"
        onClick={() => onChange(kg + 0.5)}
        disabled={kg >= MAX_KG}
        aria-label="Increase weight"
        className="h-11 w-11 cursor-pointer rounded-full bg-[#a8520f] text-2xl font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
};

const CUSTOM_CAKE = { name: "Customized Cake", custom: true };

// With buttonLabel, a button opens the popup instead of a cake card
const CakeCard = ({ cake, onAdd, defaultPickup, buttonLabel }) => {
  const [open, setOpen] = useState(false);
  const [kg, setKg] = useState(1);
  const [message, setMessage] = useState("");
  const [pickup, setPickup] = useState("");

  const item = {
    name: cake.name,
    ref: cake.ref || "",
    custom: Boolean(cake.custom),
    weight: kgLabel(kg),
    price: priceFor(cake, kg),
    message: message.trim(),
    pickup,
  };

  const openModal = () => {
    // Reuse the pickup time from the last cart item while it is still valid
    setPickup(isValidPickup(defaultPickup) ? defaultPickup : "");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setKg(1);
    setMessage("");
    setPickup("");
  };

  return (
    <>
      {buttonLabel ? (
        <button type="button" onClick={openModal} className="mt-6 cursor-pointer rounded-full bg-[#a8520f] px-8 py-3 font-semibold text-white shadow-md transition-colors hover:bg-[#8a4310]">
          {buttonLabel}
        </button>
      ) : (
        <article
          role="button"
          tabIndex={0}
          onClick={openModal}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openModal()}
          className="group cursor-pointer overflow-hidden rounded-3xl border border-[#f5dfba] bg-white shadow-[0_10px_24px_-12px_rgba(138,67,16,0.35)] transition-all duration-300 hover:-translate-y-1.5"
        >
          <div
            className="relative h-56 sm:h-64"
            style={{ background: `radial-gradient(circle at 50% 40%, #fffaf0 30%, ${cake.color}30)` }}
          >
            {cake.ref && (
              <span className="absolute left-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#a8520f] shadow-sm">
                {cake.ref}
              </span>
            )}
            {cake.image ? (
              // Plain <img>, not next/image: cake photo URLs come from the Google
              // Sheet and can be on any host, so they can't be pre-whitelisted
              // in next.config.js the way next/image requires.
              <img src={cake.image} alt={`${cake.name} cake`} className="h-full w-full object-cover" />
            ) : (
              <CakeArt color={cake.color} />
            )}
          </div>

          <div className="flex min-h-[5rem] flex-col justify-center border-t border-[#f5dfba] px-4 py-2">
            <h2 className="text-center font-pacifico text-2xl leading-8 text-[#4a2414]">{cake.name}</h2>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="font-semibold text-[#a8520f]">
                {cake.fullPrice ? `${rupees(cake.fullPrice)}/kg` : ""}
              </p>
              <p className="text-xs text-[#a8520f]">Tap to order</p>
            </div>
          </div>
        </article>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={close}>
          <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-3xl bg-[#fff5e4] p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="-mr-2 -mt-2 ml-auto block cursor-pointer text-3xl leading-none text-[#4a2414] hover:text-[#c56517]"
            >
              &times;
            </button>

            <h2 className="font-pacifico text-2xl leading-9 text-[#4a2414]">{cake.name}</h2>
            {item.price > 0 && (
              <p className="mt-1 font-semibold text-[#a8520f]">
                {item.weight}: {rupees(item.price)}
              </p>
            )}
            {cake.custom && (
              <p className="mt-2 text-sm text-[#7a5a3a]">Attach your reference image in the WhatsApp chat after sending your order.</p>
            )}
            <WeightPicker kg={kg} onChange={setKg} />

            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={40}
              aria-label="Message on cake"
              placeholder="Message on cake (optional)"
              className="mt-3 w-full rounded-xl border border-[#f5dfba] bg-white px-4 py-3 text-[#4a2414]"
            />

            <label className="mt-5 block text-left text-sm font-semibold text-[#4a2414]">
              Pickup date &amp; time
              <div className="mt-1 font-normal">
                <PickupInput value={pickup} onChange={setPickup} className="border-[#f5dfba]" />
              </div>
              <span className="mt-1 block text-xs font-normal text-[#7a5a3a]">
                Available from 24 hours from now, up to one month ahead.
              </span>
            </label>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={!isValidPickup(pickup)}
                onClick={() => { onAdd(item); close(); }}
                className="cursor-pointer rounded-full bg-[#a8520f] px-8 py-3 font-semibold text-white hover:bg-[#8a4310] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Lives only until the page is refreshed
let savedCart = [];

// cakes is passed in already-resolved from the server (sheet data, or
// flavours.js if the sheet couldn't be read) — this component has no
// fetching of its own, so there is no loading flash to handle here.
const CatalogClient = ({ cakes }) => {
  const [cart, setCart] = useState(savedCart);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("premium");

  const premiumCakes = cakes.filter((cake) => !cake.custom);
  const customCakes = cakes.filter((cake) => cake.custom);

  const saveCart = (next) => {
    savedCart = next;
    setCart(next);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-blackadder text-6xl text-[#c56517]">Our Signature Cake Collection</h1>

      <div className="mx-auto mt-8 flex max-w-xl rounded-full border border-[#f0d5ae] bg-white p-1.5 shadow-sm" role="tablist" aria-label="Cake catalog sections">
        <button type="button" role="tab" aria-selected={activeTab === "premium"} onClick={() => setActiveTab("premium")} className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-colors sm:text-base ${activeTab === "premium" ? "bg-[#a8520f] text-white shadow" : "text-[#7a3b22] hover:bg-[#fff5e4]"}`}>Our Premium Cakes</button>
        <button type="button" role="tab" aria-selected={activeTab === "custom"} onClick={() => setActiveTab("custom")} className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-colors sm:text-base ${activeTab === "custom" ? "bg-[#a8520f] text-white shadow" : "text-[#7a3b22] hover:bg-[#fff5e4]"}`}>Customizable Cakes</button>
      </div>

      {activeTab === "premium" ? (
        <section role="tabpanel" aria-label="Our Premium Cakes">
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {premiumCakes.map((cake) => (
              <CakeCard key={cake.name} cake={cake} defaultPickup={cart[cart.length - 1]?.pickup} onAdd={(item) => saveCart([...cart, item])} />
            ))}
          </div>
        </section>
      ) : (
        <section role="tabpanel" aria-label="Customizable Cakes" className="mt-10">
          <div className="rounded-3xl border border-[#f5dfba] bg-white px-5 py-9 text-center shadow-[0_10px_24px_-12px_rgba(138,67,16,0.25)] sm:px-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a8520f]">Made for your moments</p>
            <h2 className="mt-2 font-pacifico text-3xl text-[#4a2414] sm:text-4xl">Customize Your Cake</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#7a5a3a]">Have a special idea in mind? Share your cake inspiration, preferred flavour, size and occasion with us. Attach a reference photograph in the WhatsApp chat when you send your request and our team will help bring your idea to life.</p>
            <CakeCard cake={CUSTOM_CAKE} buttonLabel="Customize Your Cake" defaultPickup={cart[cart.length - 1]?.pickup} onAdd={(item) => saveCart([...cart, item])} />
          </div>

          {customCakes.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {customCakes.map((cake) => (
                <CakeCard key={cake.name} cake={cake} defaultPickup={cart[cart.length - 1]?.pickup} onAdd={(item) => saveCart([...cart, item])} />
              ))}
            </div>
          ) : (
            <div className="mt-12">
              <h2 className="text-center font-pacifico text-3xl text-[#4a2414]">Cake References</h2>
              <p className="mt-2 text-center text-[#7a5a3a]">A little inspiration for your next celebration. These are reference designs, not fixed products.</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: "Theme Cakes", weight: "Custom weight", image: "/assests/slider/cake-01.webp" },
                  { name: "Designer Cakes", weight: "Custom weight", image: "/assests/slider/cake-05.webp" },
                  { name: "Fondant Cakes", weight: "Custom weight", image: "/assests/slider/cake-09.webp" },
                ].map((ref) => (
                  <article key={ref.name} className="overflow-hidden rounded-3xl border border-[#f5dfba] bg-white shadow-[0_10px_24px_-12px_rgba(138,67,16,0.3)]">
                    <div className="h-64 bg-[#fff5e4]"><img src={ref.image} alt={`${ref.name} reference cake`} className="h-full w-full object-cover" loading="lazy" /></div>
                    <div className="p-4 text-center"><h3 className="font-pacifico text-2xl text-[#4a2414]">{ref.name}</h3><p className="mt-1 text-sm text-[#a8520f]">Weight: {ref.weight}</p></div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12 rounded-3xl border border-[#f5dfba] bg-[#fff5e4] px-5 py-8 text-center">
            <h2 className="font-pacifico text-2xl text-[#4a2414]">Looking for more inspiration?</h2>
            <p className="mt-2 text-[#7a5a3a]">Explore more creations and share the design you love with us on Instagram.</p>
            <a href="https://www.instagram.com/breadfactorypondy" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-full bg-[#a8520f] px-7 py-3 font-semibold text-white transition-colors hover:bg-[#8a4310]">Explore More Designs on our Instagram</a>
          </div>
        </section>
      )}

      <Cart
        cart={cart}
        saveCart={saveCart}
        open={open}
        setOpen={setOpen}
      />
    </main>
  );
};

export default CatalogClient;