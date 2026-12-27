"use client";
import Image from "next/image";
import React, { useState } from "react";
import { flavours } from "./flavours";

const MAX_KG = 10;

const kgNumber = (kg) => `${Math.floor(kg) || ""}${{ 0.25: "¼", 0.5: "½" }[kg % 1] || ""}`;
const kgLabel = (kg) => `${kgNumber(kg)} kg`;

// Reads "1.5", "1 1/2", "11/2" or "1½"
const parseKg = (text) =>
  text
    .replace(/kg/i, "")
    .replace("½", " 1/2")
    .replace("¼", " 1/4")
    .trim()
    .replace(/^(\d+)([13]\/[24])$/, "$1 $2")
    .split(/\s+/)
    .reduce((sum, part) => {
      const [a, b = 1] = part.split("/");
      return sum + Number(a) / Number(b);
    }, 0);

// Nearest allowed weight: ¼, then steps of ½
const snapKg = (v) =>
  v <= 0.375 ? 0.25 : Math.min(MAX_KG, Math.max(0.5, Math.round(v * 2) / 2));

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

const describe = (item) =>
  [
    `${item.name}, ${item.weight}`,
    item.message.trim() && `Message on cake: ${item.message.trim()}`,
    item.price ? `Price: ${rupees(item.price)}` : "Please share the price.",
  ]
    .filter(Boolean)
    .join("\n");

const whatsappLink = (items) => {
  const list = items.map((item, i) => `${i + 1}. ${describe(item)}`).join("\n\n");
  const allPriced = items.every((item) => item.price);
  const total =
    items.length > 1 && allPriced
      ? `\n\nTotal: ${rupees(items.reduce((sum, item) => sum + item.price, 0))}`
      : "";
  const text = `Hi Bread Factory, I would like to order:\n\n${list}${total}`;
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
        onClick={() => onChange(kg <= 0.5 ? 0.25 : kg - 0.5)}
        disabled={kg <= 0.25}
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
        onClick={() => onChange(kg < 0.5 ? 0.5 : kg + 0.5)}
        disabled={kg >= MAX_KG}
        aria-label="Increase weight"
        className="h-11 w-11 cursor-pointer rounded-full bg-[#a8520f] text-2xl font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
};

const CakeCard = ({ cake, onAdd }) => {
  const [open, setOpen] = useState(false);
  const [kg, setKg] = useState(1);
  const [message, setMessage] = useState("");

  const item = {
    name: cake.name,
    weight: kgLabel(kg),
    price: Math.round(cake.price * kg),
    message: message.trim(),
  };

  const close = () => {
    setOpen(false);
    setKg(1);
    setMessage("");
  };

  return (
    <>
      <article className="group overflow-hidden rounded-3xl border border-[#f5dfba] bg-white shadow-[0_10px_24px_-12px_rgba(138,67,16,0.35)] transition-all duration-300 hover:-translate-y-1.5">
        <div
          className="relative h-56"
          style={{ background: `radial-gradient(circle at 50% 40%, #fffaf0 30%, ${cake.color}30)` }}
        >
          {cake.image ? (
            <Image src={cake.image} alt={`${cake.name} cake`} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
          ) : (
            <CakeArt color={cake.color} />
          )}
        </div>

        <div className="border-t border-[#f5dfba] p-5">
          <h2 className="text-center font-pacifico text-2xl leading-9 text-[#4a2414]">{cake.name}</h2>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="font-semibold text-[#a8520f]">
              {cake.price ? `${rupees(cake.price)} / kg` : "Price on request"}
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="cursor-pointer rounded-full bg-[#a8520f] px-7 py-2.5 font-semibold text-white hover:bg-[#8a4310]"
            >
              Order
            </button>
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
              {item.price ? rupees(item.price) : "Price on request"}
            </p>

            <WeightPicker kg={kg} onChange={setKg} />

            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={40}
              aria-label="Message on cake"
              placeholder="Message on cake (optional)"
              className="mt-5 w-full rounded-xl border border-[#f5dfba] bg-white px-4 py-3 text-[#4a2414]"
            />

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => { onAdd(item); close(); }}
                className="cursor-pointer rounded-full bg-[#a8520f] px-8 py-3 font-semibold text-white hover:bg-[#8a4310]"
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

const Catalog = () => {
  const [cart, setCart] = useState(savedCart);
  const [open, setOpen] = useState(false);

  const saveCart = (next) => {
    savedCart = next;
    setCart(next);
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const allPriced = cart.every((item) => item.price);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-blackadder text-6xl text-[#c56517]">Our Cakes</h1>

      <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {flavours.map((cake) => (
          <CakeCard key={cake.name} cake={cake} onAdd={(item) => saveCart([...cart, item])} />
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

                  <div className="mt-2 flex justify-between text-sm">
                    <span>{item.price ? rupees(item.price) : "Price on request"}</span>
                    <button type="button" onClick={() => saveCart(cart.filter((_, n) => n !== i))} className="cursor-pointer text-red-700 underline">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {cart.length > 0 ? (
              <>
                <p className="my-4 flex justify-between font-semibold text-[#4a2414]">
                  <span>Total</span>
                  <span>{allPriced ? rupees(total) : "To be confirmed"}</span>
                </p>
                <a
                  href={whatsappLink(cart)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#a8520f] py-3 text-center font-semibold text-white"
                >
                  Send order on WhatsApp
                </a>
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

export default Catalog;