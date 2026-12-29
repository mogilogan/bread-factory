"use client";
import React, { useState } from "react";

export const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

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

export const isValidPickup = (value) => {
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
    item.price
      ? `• Price: *${rupees(item.price)}*`
      : item.custom && "• Price: Please share the price",
  ]
    .filter(Boolean)
    .join("\n");

// Customer details live only until the page is refreshed
let savedCustomer = { name: "", phone: "" };

const whatsappMessage = (items, customer) => {
  const isCustomOrder = items.some((item) => item.custom);
  const list = items.map(describe).join("\n\n");
  const total = items.length > 1 && items.every((item) => item.price)
    ? `\n\n*Total: ${rupees(items.reduce((sum, item) => sum + item.price, 0))}*`
    : "";
  const phone = customer.phone.trim()
    ? `\n*Alt. phone:* +91 ${cleanPhone(customer.phone)}`
    : "";
  const reference = isCustomOrder ? "I will attach the reference cake image in this chat.\n\n" : "";
  return (
    `Hi Bread Factory, I would like to place ${isCustomOrder ? "a customized cake order" : "an order"}.\n\n` +
    `──────────────\n${list}${total}\n──────────────\n\n` +
    `*Name:* ${customer.name.trim()}${phone}\n\n` +
    reference +
    `Thank you!`
  );
};

const whatsappLink = (items, customer) =>
  `https://wa.me/919943490921?text=${encodeURIComponent(whatsappMessage(items, customer))}`;

const SHAPES = ["Round", "Square", "Heart", "Rectangle"];

// Text box + an on-page dropdown panel (not the browser's native datalist,
// which on mobile shows as autocomplete chips above the keyboard instead of
// a real dropdown). Typing filters the list; picking an option fills the box;
// the person can still type anything else of their own.
export const ShapeInput = ({ value, onChange, className = "" }) => {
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
export const PickupInput = ({ value, onChange, className = "" }) => {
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

// The floating cart button (always visible) and the cart drawer
const Cart = ({ cart, saveCart, open, setOpen }) => {
  const [customer, setCustomer] = useState(savedCustomer);

  const saveCustomer = (next) => {
    savedCustomer = next;
    setCustomer(next);
  };

  const isCustomOrder = cart.some((item) => item.custom);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const allPriced = cart.every((item) => item.price);
  const allPickupsValid = cart.every((item) => isValidPickup(item.pickup));
  const nameValid = customer.name.trim().length > 0;
  const phoneValid = !customer.phone.trim() || isValidPhone(customer.phone);
  const canSend = allPickupsValid && nameValid && phoneValid;

  const sendOrder = () => window.open(whatsappLink(cart, customer), "_blank", "noopener,noreferrer");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open cart, ${cart.length} ${cart.length === 1 ? "item" : "items"}`}
        className="fixed bottom-6 right-6 z-40 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-[#a8520f] text-white shadow-xl hover:bg-[#8a4310]"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
          <path d="M2 3h3l2.7 12.4h11.2L21.5 7H6" />
        </svg>
        {cart.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-[#c4162c] px-1 text-xs font-bold">
            {cart.length}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={() => setOpen(false)}>
          <aside className="h-full w-full max-w-md overflow-y-auto overscroll-contain bg-[#fff5e4] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-pacifico text-2xl text-[#4a2414]">Your cart</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="cursor-pointer text-3xl text-[#4a2414]">
                &times;
              </button>
            </div>

            <ul className="mt-4 space-y-3">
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

                  <div className="mt-2 flex justify-between gap-2 text-sm">
                    <span>{item.price ? `${item.weight}: ${rupees(item.price)}` : ""}</span>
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
                {isCustomOrder && (
                  <p className="mt-4 rounded-2xl border border-[#e8c99d] bg-white p-4 text-center text-sm font-semibold text-[#4a2414]">
                    Please attach your reference cake image in the WhatsApp chat after sending your order.
                  </p>
                )}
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
                {allPriced && <p className="my-4 flex justify-between font-semibold text-[#4a2414]">
                  <span>Total</span><span>{rupees(total)}</span>
                </p>}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={sendOrder}
                    disabled={!canSend}
                    className="w-full cursor-pointer rounded-full bg-[#a8520f] py-3 text-center font-semibold text-white transition-colors hover:bg-[#8a4310] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Send order on WhatsApp
                  </button>
                  {!canSend && (
                    <p className="mt-2 text-center text-xs text-red-700">
                      Enter your name and a valid pickup date &amp; time for every item to continue.
                    </p>
                  )}
                </div>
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
    </>
  );
};

export default Cart;