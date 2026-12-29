"use client";
import React, { useState } from "react";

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

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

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

const pad = (n) => String(n).padStart(2, "0");
const toInputValue = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

// Pickup window: from 24 hours from now until the same date next month
const pickupWindow = () => {
  const now = new Date();
  const min = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  min.setMinutes(Math.ceil(min.getMinutes() / 15) * 15, 0, 0);
  const lastDayNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
  const max = new Date(now.getFullYear(), now.getMonth() + 1, Math.min(now.getDate(), lastDayNextMonth), 23, 59);
  return { min: toInputValue(min), max: toInputValue(max) };
};

const isValidPickup = (value) => {
  const { min, max } = pickupWindow();
  return Boolean(value) && value >= min && value <= max;
};

// Accepts 10-digit Indian mobiles, with optional +91 / 0 prefix, spaces or dashes
const cleanPhone = (text) => text.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
const isValidPhone = (text) => /^[6-9]\d{9}$/.test(cleanPhone(text));

// Shown if an order needs a human follow-up; tapping it opens the phone dialer.
const SHOP_PHONE = "+919943490921";
const SHOP_PHONE_DISPLAY = "+91 99434 90921";

const formatPickup = (value) =>
  new Date(value).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

const describe = (item, i) =>
  [
    `*${i + 1}. ${item.name}*`,
    `• Weight: ${item.weight}`,
    item.shape?.trim() && `• Shape/size: ${item.shape.trim()}`,
    item.message.trim() && `• Message on cake: ${item.message.trim()}`,
    item.pickup && `• I will Pickup at: ${formatPickup(item.pickup)}`,
    item.price ? `• Price: *${rupees(item.price)}*` : "• Price: Please share the price",
  ]
    .filter(Boolean)
    .join("\n");

const whatsappLink = (items, customer) => {
  const list = items.map(describe).join("\n\n");
  const allPriced = items.every((item) => item.price);
  const total =
    items.length > 1 && allPriced
      ? `\n\n*Total: ${rupees(items.reduce((sum, item) => sum + item.price, 0))}*`
      : "";
    const phone = customer.phone.trim()
    ? `\n*Alt. phone:* +91 ${cleanPhone(customer.phone)}`
    : "";
  const text =
    `Hi Bread Factory, I would like to place an order.\n\n` +
    `──────────────\n${list}${total}\n──────────────\n\n` +
    `*Name:* ${customer.name.trim()}${phone}\n\n` +
    `Thank you!`;
  return `https://wa.me/919943490921?text=${encodeURIComponent(text)}`;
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

const SHAPES = ["Round", "Square", "Heart", "Rectangle"];

// Text box + an on-page dropdown panel (not the browser's native datalist,
// which on mobile shows as autocomplete chips above the keyboard instead of
// a real dropdown). Typing filters the list; picking an option fills the box;
// the person can still type anything else of their own.
const ShapeInput = ({ value, onChange, className = "" }) => {
  const [open, setOpen] = useState(false);
  const closeTimer = React.useRef(null);

  const matches = SHAPES.filter((shape) => shape.toLowerCase().includes(value.trim().toLowerCase()));

  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  const pick = (shape) => {
    clearTimeout(closeTimer.current);
    onChange(shape);
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={scheduleClose}
        maxLength={40}
        aria-label="Cake shape or size"
        placeholder="Cake shape / size (optional)"
        autoComplete="off"
        className={`w-full rounded-xl border bg-white px-3 py-2 text-[#4a2414] ${className}`}
      />
      {open && matches.length > 0 && (
        <ul
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-[#f5dfba] bg-white text-left shadow-lg"
        >
          {matches.map((shape) => (
            <li key={shape}>
              <button
                type="button"
                onClick={() => pick(shape)}
                className="w-full cursor-pointer px-4 py-2 text-[#4a2414] hover:bg-[#fff5e4]"
              >
                {shape}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const SLOT_START = 9; // first pickup slot: 9:00 AM
const SLOT_END = 21; // last pickup slot: 9:00 PM

const SLOTS = [];
for (let h = SLOT_START; h <= SLOT_END; h++) {
  for (const m of [0, 30]) {
    if (h === SLOT_END && m) continue;
    SLOTS.push(`${pad(h)}:${pad(m)}`);
  }
}

const slotLabel = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};
const PickupInput = ({ value, onChange, className = "" }) => {
  const { min, max } = pickupWindow();
  const [minDate, minTime] = min.split("T");
  const maxDate = max.split("T")[0];
  const [date, setDate] = useState(value ? value.split("T")[0] : "");
  const [time, setTime] = useState(value ? value.split("T")[1] : "");
  const outOfRange = Boolean(value) && (value < min || value > max);

  const update = (d, t) => {
    setDate(d);
    setTime(t);
    onChange(d && t ? `${d}T${t}` : "");
  };

  const onDateChange = (d) => {
    // drop the chosen time if it is too early for the first allowed day
    update(d, d === minDate && time < minTime ? "" : time);
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="date"
          value={date}
          min={minDate}
          max={maxDate}
          onChange={(e) => onDateChange(e.target.value)}
          aria-label="Pickup date"
          className={`min-w-0 flex-1 rounded-xl border bg-white px-3 py-2 text-[#4a2414] ${className}`}
        />
        <select
          value={time}
          disabled={!date}
          onChange={(e) => update(date, e.target.value)}
          aria-label="Pickup time"
          className={`w-32 rounded-xl border bg-white px-2 py-2 text-[#4a2414] disabled:opacity-50 ${className}`}
        >
          <option value="">Time</option>
          {SLOTS.map((slot) => (
            <option key={slot} value={slot} disabled={date === minDate && slot < minTime}>
              {slotLabel(slot)}
            </option>
          ))}
        </select>
      </div>
      {outOfRange && (
        <p className="mt-1 text-xs text-red-700">
          Please pick between {formatPickup(min)} and {formatPickup(max)}.
        </p>
      )}
    </div>
  );
};

const CakeCard = ({ cake, onAdd, defaultPickup }) => {
  const [open, setOpen] = useState(false);
  const [kg, setKg] = useState(1);
  const [message, setMessage] = useState("");
  const [pickup, setPickup] = useState("");
  const [shape, setShape] = useState("");

  const item = {
    name: cake.name,
    weight: kgLabel(kg),
    price: priceFor(cake, kg),
    message: message.trim(),
    shape: shape.trim(),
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
    setShape("");
    setPickup("");
  };

  return (
    <>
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
              {cake.fullPrice ? `${rupees(cake.fullPrice)}/kg` : "Price on request"}
            </p>
            <p className="text-xs text-[#a8520f]">Tap to order</p>
          </div>
        </div>
      </article>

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
            <p className="mt-1 font-semibold text-[#a8520f]">
              {item.price ? `${item.weight}: ${rupees(item.price)}` : "Price on request"}
            </p>
            <WeightPicker kg={kg} onChange={setKg} />

            <div className="mt-5">
              <ShapeInput value={shape} onChange={setShape} className="border-[#f5dfba] px-4 py-3" />
            </div>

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
let savedCustomer = { name: "", phone: "" };

// cakes is passed in already-resolved from the server (sheet data, or
// flavours.js if the sheet couldn't be read) — this component has no
// fetching of its own, so there is no loading flash to handle here.
const CatalogClient = ({ cakes }) => {
  const [cart, setCart] = useState(savedCart);
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState(savedCustomer);

  const saveCustomer = (next) => {
    savedCustomer = next;
    setCustomer(next);
  };

  const saveCart = (next) => {
    savedCart = next;
    setCart(next);
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const allPriced = cart.every((item) => item.price);
  const allPickupsValid = cart.every((item) => isValidPickup(item.pickup));
  const nameValid = customer.name.trim().length > 0;
  const phoneValid = !customer.phone.trim() || isValidPhone(customer.phone);
  const canSend = allPickupsValid && nameValid && phoneValid;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-blackadder text-6xl text-[#c56517]">Our Signature Cake Collection</h1>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cakes.map((cake) => (
          <CakeCard
            key={cake.name}
            cake={cake}
            defaultPickup={cart[cart.length - 1]?.pickup}
            onAdd={(item) => saveCart([...cart, item])}
          />
        ))}
      </div>

      {cart.length > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 cursor-pointer rounded-full bg-[#a8520f] px-6 py-4 font-semibold text-white shadow-xl"
        >
          🛒 Cart ({cart.length})
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={() => setOpen(false)}>
          <aside className="flex h-full w-full max-w-md flex-col bg-[#fff5e4] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-pacifico text-2xl text-[#4a2414]">Your cart</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="cursor-pointer text-3xl text-[#4a2414]">
                &times;
              </button>
            </div>

            <ul className="mt-4 flex-1 space-y-3 overflow-y-auto">
              {cart.map((item, i) => (
                <li key={i} className="rounded-2xl border border-[#f5dfba] bg-white p-4 text-[#4a2414]">
                  <p className="font-semibold">{item.name} · {item.weight}</p>

                  <label className="mt-2 block text-sm">
                    Cake shape / size
                    <div className="mt-1">
                      <ShapeInput
                        value={item.shape || ""}
                        onChange={(value) =>
                          saveCart(cart.map((c, n) => (n === i ? { ...c, shape: value } : c)))
                        }
                        className="border-[#c56517]"
                      />
                    </div>
                  </label>

                  <label className="mt-2 block text-sm">
                    Message on cake
                    <input
                      value={item.message}
                      onChange={(e) =>
                        saveCart(cart.map((c, n) => (n === i ? { ...c, message: e.target.value } : c)))
                      }
                      maxLength={40}
                      placeholder="Add a message (optional)"
                      className="mt-1 w-full rounded-xl border border-[#c56517] bg-[#fffaf0] px-3 py-2"
                    />
                  </label>

                  <label className="mt-2 block text-sm">
                    Pickup date &amp; time
                    <div className="mt-1">
                      <PickupInput
                        value={item.pickup}
                        onChange={(value) =>
                          saveCart(cart.map((c, n) => (n === i ? { ...c, pickup: value } : c)))
                        }
                        className="border-[#c56517]"
                      />
                    </div>
                  </label>

                  <div className="mt-2 flex justify-between text-sm">
                    <span>
                      {item.price ? `${item.weight}: ${rupees(item.price)}` : "Price on request"}
                    </span>
                    <button type="button" onClick={() => saveCart(cart.filter((_, n) => n !== i))} className="cursor-pointer text-red-700 underline">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {cart.length > 0 ? (
              <>
                <p className="mt-4 text-center text-sm font-semibold text-[#a8520f]">
                  Home delivery is not available — Pickup from the nearest branch.
                </p>
                <div className="mt-2 space-y-2 text-sm text-[#4a2414]">
                  <label className="block">
                    Your name *
                    <input
                      value={customer.name}
                      onChange={(e) => saveCustomer({ ...customer, name: e.target.value })}
                      maxLength={40}
                      autoComplete="name"
                      placeholder="Full name"
                      className="mt-1 w-full rounded-xl border border-[#c56517] bg-[#fffaf0] px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    Alternate phone number (optional)
                    <input
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => saveCustomer({ ...customer, phone: e.target.value })}
                      maxLength={16}
                      autoComplete="tel"
                      placeholder="10-digit mobile number"
                      className="mt-1 w-full rounded-xl border border-[#c56517] bg-[#fffaf0] px-3 py-2"
                    />
                    {!phoneValid && (
                      <span className="mt-1 block text-xs text-red-700">Enter a valid 10-digit mobile number.</span>
                    )}
                  </label>
                </div>
                <p className="my-4 flex justify-between font-semibold text-[#4a2414]">
                  <span>Total</span>
                  <span>{allPriced ? rupees(total) : "To be confirmed"}</span>
                </p>
                {canSend ? (
                  <a
                    href={whatsappLink(cart, customer)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#a8520f] py-3 text-center font-semibold text-white"
                  >
                    Send order on WhatsApp
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled
                      className="cursor-not-allowed rounded-full bg-[#a8520f] py-3 text-center font-semibold text-white opacity-40"
                    >
                      Send order on WhatsApp
                    </button>
                    <p className="mt-2 text-center text-xs text-red-700">
                      Enter your name and a valid pickup date &amp; time for every item to continue.
                    </p>
                  </>
                )}
                <p className="mt-3 text-center text-base text-[#7a5a3a]">
                  Didn't get a confirmation within an hour? Kindly{" "}
                  <a href={`tel:${SHOP_PHONE}`} className="font-semibold text-[#a8520f] underline">
                    contact us at {SHOP_PHONE_DISPLAY}
                  </a>
                  .
                </p>
                <button type="button" onClick={() => { saveCart([]); setOpen(false); }} className="mt-3 cursor-pointer text-sm text-gray-600 underline">
                  Clear cart
                </button>
              </>
            ) : (
              <p className="text-center text-[#4a2414]">Your cart is empty.</p>
            )}
          </aside>
        </div>
      )}
    </main>
  );
};

export default CatalogClient;