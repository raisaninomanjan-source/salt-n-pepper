"use client";

import { useEffect, useState } from "react";
import { clamp } from "../lib/clamp.mjs";
import { isFilled } from "../lib/is-filled.mjs";

/**
 * OrderFlow
 * ---------
 * The complete "Order Online" flow rendered by the /order route:
 *
 *   1. menu      - all food items with price + "Add to Cart"
 *   2. top bar   - cart icon with total items and total price (sticky)
 *   3. checkout  - clicking the cart shows the cart lines (+/- qty, remove),
 *                  the bill (Subtotal + Delivery Fee Rs 500 = Total Bill),
 *                  a form with Name / Phone / Address, and the minimum-order
 *                  rule: below Rs 1000 a red warning + progress bar show and
 *                  Place Order stays disabled (validated with isFilled,
 *                  quantities bounded with clamp)
 *   4. payment   - payment method selection (Cash on Delivery / JazzCash /
 *                  Credit-Debit Card) + order summary (total bill, delivery
 *                  charges, grand total) + "Confirm Order & Pay"
 *   5. success   - "Order Placed Successfully! Your Order ID is #XXXXX"
 *                  with the payment method and a 30-40 mins estimate
 *
 * The cart is persisted in localStorage (restored after hydration so the
 * server render and the first client render match). Quantity changes are
 * bounded with clamp() and the checkout fields are validated with isFilled().
 */

const MENU = [
  { id: "zinger-burger", name: "Zinger Burger", desc: "Crispy chicken fillet, lettuce & mayo", price: 495, icon: "fa-burger", img: "/images/menu/zinger-burger.jpg" },
  { id: "smash-beef-burger", name: "Smash Beef Burger", desc: "Double beef patty, cheddar & pickles", price: 690, icon: "fa-burger", img: "/images/menu/beef-burger.jpg" },
  { id: "chicken-wings", name: "Crispy Chicken Wings", desc: "8 pieces, tossed in our signature sauce", price: 550, icon: "fa-drumstick-bite", img: "/images/menu/chicken-wings.jpg" },
  { id: "chicken-karahi", name: "Chicken Karahi", desc: "Boneless chicken cooked in a spicy handi gravy", price: 1250, icon: "fa-bowl-food", img: "/images/menu/chicken-karahi.jpg" },
  { id: "chicken-biryani", name: "Chicken Biryani", desc: "Aromatic basmati rice with spiced chicken", price: 450, icon: "fa-bowl-rice", img: "/images/menu/chicken-biryani.jpg" },
  { id: "chicken-tikka", name: "Chicken Tikka", desc: "Char-grilled marinated chicken pieces", price: 650, icon: "fa-fire", img: "/images/menu/chicken-tikka.jpg" },
  { id: "margherita-pizza", name: "Margherita Pizza", desc: "Tomato, mozzarella & fresh basil", price: 1195, icon: "fa-pizza-slice", img: "/images/menu/margherita-pizza.jpg" },
  { id: "tikka-pizza", name: "Chicken Tikka Pizza", desc: "Spiced tikka chicken, onion & capsicum", price: 1395, icon: "fa-pizza-slice", img: "/images/menu/tikka-pizza.jpg" },
  { id: "grilled-fish", name: "Grilled Fish Platter", desc: "Seasoned fillet with lemon & herbs", price: 950, icon: "fa-fish", img: "/images/menu/grilled-fish.jpg" },
  { id: "chicken-pasta", name: "Chicken Pasta Alfredo", desc: "Creamy alfredo sauce & grilled chicken", price: 995, icon: "fa-utensils", img: "/images/menu/chicken-pasta-alfredo.jpg" },
  { id: "club-sandwich", name: "Club Sandwich", desc: "Triple-decker with chicken, egg & salad", price: 550, icon: "fa-bread-slice", img: "/images/menu/club-sandwich.jpg" },
  { id: "french-fries", name: "French Fries", desc: "Crispy golden fries with seasoning", price: 250, icon: "fa-carrot", img: "/images/menu/french-fries.jpg" },
  { id: "lava-cake", name: "Chocolate Lava Cake", desc: "Warm cake with a molten centre", price: 350, icon: "fa-cookie-bite", img: "/images/menu/lava-cake.jpg" },
  { id: "ice-cream", name: "Ice Cream Sundae", desc: "Vanilla scoops, chocolate sauce & nuts", price: 300, icon: "fa-ice-cream", img: "/images/menu/ice-cream.jpg" },
  { id: "cold-coffee", name: "Cold Coffee", desc: "Blended iced coffee with cream", price: 350, icon: "fa-mug-hot", img: "/images/menu/cold-coffee.jpg" },
  { id: "lime-soda", name: "Fresh Lime Soda", desc: "Chilled lime with a fizzy kick", price: 200, icon: "fa-glass-water", img: "/images/menu/lime-soda.jpg" },
];

const CART_KEY = "snp-order-cart";
const MAX_QTY = 99;
const DELIVERY_CHARGE = 500;
/** orders below this subtotal cannot proceed to payment */
const MIN_ORDER = 1000;

/** the three payment methods offered at checkout */
const PAY_METHODS = [
  { id: "cod", name: "Cash on Delivery", desc: "Pay cash when your food arrives", icon: "fa-money-bill-wave" },
  { id: "jazzcash", name: "JazzCash", desc: "Enter JazzCash mobile number and confirm", icon: "fa-mobile-screen-button" },
  { id: "card", name: "Credit / Debit Card", desc: "Visa, Mastercard & debit cards", icon: "fa-credit-card" },
];

/** 1250 -> "1,250" (locale-independent, identical on server and client) */
function fmtPrice(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* input formatters - applied on every keystroke (client only) */
const formatJazz = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 4 ? `${d.slice(0, 4)}-${d.slice(4)}` : d;
};
const formatCardNumber = (v) =>
  v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
const formatCvv = (v) => v.replace(/\D/g, "").slice(0, 4);

export default function OrderFlow() {
  const [cart, setCart] = useState({});
  const [view, setView] = useState("menu"); // menu | checkout | payment | success
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState({});
  const [pay, setPay] = useState({
    method: "",
    jazz: "",
    cardNumber: "",
    cardName: "",
    cardExpiry: "",
    cardCvv: "",
  });
  const [payErrors, setPayErrors] = useState({});
  const [lastOrder, setLastOrder] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  // restore the saved cart after hydration (SSR always renders an empty cart)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "object") setCart(saved);
      }
    } catch {
      /* corrupted storage - start with an empty cart */
    }
    setHydrated(true);
  }, []);

  // persist every cart change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage unavailable (private mode) - the in-memory cart still works */
    }
  }, [cart, hydrated]);

  const count = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const total = MENU.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);
  // minimum order rule: below Rs. 1000 the Place Order button stays disabled
  const belowMin = total < MIN_ORDER;
  const minRemaining = Math.max(0, MIN_ORDER - total);
  const minPercent = Math.min(100, (total / MIN_ORDER) * 100);

  const addItem = (id) =>
    setCart((c) => ({ ...c, [id]: clamp((c[id] || 0) + 1, 0, MAX_QTY) }));

  const setQty = (id, qty) =>
    setCart((c) => {
      const next = { ...c };
      const q = clamp(qty, 0, MAX_QTY);
      if (q <= 0) delete next[id];
      else next[id] = q;
      return next;
    });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const submitOrder = (e) => {
    e.preventDefault();
    // minimum order rule - the Place Order button is disabled below it too,
    // this guard covers any bypass (e.g. form submission via Enter)
    if (total < MIN_ORDER) return;
    const errs = {};
    if (!isFilled(form.name)) errs.name = "Please enter your name.";
    if (!isFilled(form.phone)) errs.phone = "Please enter your phone number.";
    else if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim()))
      errs.phone = "Please enter a valid phone number.";
    if (!isFilled(form.address)) errs.address = "Please enter your delivery address.";
    if (count === 0) errs.cart = "Your cart is empty.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // delivery details are valid -> move to the payment step
    setPayErrors({});
    setView("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- payment step ---------- */

  const selectMethod = (id) => {
    setPay((p) => ({ ...p, method: id }));
    setPayErrors({}); // stale errors from another method
  };

  const onPayChange = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === "jazz") v = formatJazz(value);
    else if (name === "cardNumber") v = formatCardNumber(value);
    else if (name === "cardExpiry") v = formatExpiry(value);
    else if (name === "cardCvv") v = formatCvv(value);
    setPay((p) => ({ ...p, [name]: v }));
    setPayErrors((err) => ({ ...err, [name]: undefined }));
  };

  const confirmPay = () => {
    const errs = {};
    if (pay.method === "jazzcash") {
      if (!/^03\d{2}-?\d{7}$/.test(pay.jazz.trim()))
        errs.jazz = "Enter a valid JazzCash number (03XX-XXXXXXX).";
    }
    if (pay.method === "card") {
      const digits = pay.cardNumber.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19)
        errs.cardNumber = "Enter a valid card number (13-19 digits).";
      if (!isFilled(pay.cardName)) errs.cardName = "Enter the card holder name.";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(pay.cardExpiry.trim()))
        errs.cardExpiry = "Use MM/YY format.";
      else {
        const [mm, yy] = pay.cardExpiry.split("/").map(Number);
        // valid through the end of the given month
        if (new Date(2000 + yy, mm) <= new Date()) errs.cardExpiry = "This card has expired.";
      }
      if (!/^\d{3,4}$/.test(pay.cardCvv.trim())) errs.cardCvv = "CVV must be 3 or 4 digits.";
    }
    setPayErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // method label shown on the success screen
    let methodLabel = "Cash on Delivery";
    if (pay.method === "jazzcash") methodLabel = `JazzCash (${pay.jazz})`;
    else if (pay.method === "card")
      methodLabel = `Credit / Debit Card (****${pay.cardNumber.replace(/\D/g, "").slice(-4)})`;

    setLastOrder({
      id: Math.floor(10000 + Math.random() * 90000), // #12345-style order id
      count,
      total,
      delivery: DELIVERY_CHARGE,
      grand: total + DELIVERY_CHARGE,
      method: methodLabel,
      lines: MENU.filter((it) => cart[it.id]).map((it) => ({
        name: it.name,
        qty: cart[it.id],
        price: it.price * cart[it.id],
      })),
      customer: { ...form },
    });
    setCart({});
    setView("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFlow = () => {
    setForm({ name: "", phone: "", address: "" });
    setErrors({});
    setPay({
      method: "",
      jazz: "",
      cardNumber: "",
      cardName: "",
      cardExpiry: "",
      cardCvv: "",
    });
    setPayErrors({});
    setLastOrder(null);
    setView("menu");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* ---------- sticky cart bar (icon + items + total) ---------- */}
      <div className="order-topbar">
        <button
          type="button"
          className="cart-pill"
          onClick={() => setView("checkout")}
          aria-label="Open cart and checkout"
        >
          <span className="cart-pill-icon">
            <i className="fa-solid fa-cart-shopping" aria-hidden="true"></i>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </span>
          <span className="cart-pill-items">
            {count} {count === 1 ? "item" : "items"}
          </span>
          <span className="cart-pill-total">Rs {fmtPrice(total)}</span>
        </button>
      </div>

      {/* ---------- 1. MENU ---------- */}
      {view === "menu" && (
        <>
          <h1 className="order-title">Order Online</h1>
          <p className="order-subtitle">
            Choose your favourite dishes - fresh, fast and delivered to your
            door.
          </p>
          <div className="menu-grid">
            {MENU.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div className="menu-card" key={item.id}>
                  <img
                    className="menu-card-img"
                    src={item.img}
                    alt={item.name}
                    loading="lazy"
                  />
                  <div className="menu-card-body">
                    <div className="menu-card-icon">
                      <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                    </div>
                    <div className="menu-card-info">
                      <h2 className="menu-card-name">{item.name}</h2>
                      <p className="menu-card-desc">{item.desc}</p>
                      <div className="menu-card-row">
                        <span className="menu-card-price">
                          Rs {fmtPrice(item.price)}
                        </span>
                        <button
                          type="button"
                          className="order-btn menu-add-btn"
                          onClick={() => addItem(item.id)}
                        >
                          Add to Cart
                        </button>
                      </div>
                      {qty > 0 && (
                        <div className="qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => setQty(item.id, qty - 1)}
                            aria-label={`Remove one ${item.name}`}
                          >
                            &minus;
                          </button>
                          <span className="qty-label">{qty} in cart</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => setQty(item.id, qty + 1)}
                            aria-label={`Add one ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ---------- 2. CHECKOUT ---------- */}
      {view === "checkout" && (
        <>
          <h1 className="order-title">Checkout</h1>
          <div className="checkout-grid">
            <section className="checkout-panel">
              <h2 className="panel-heading">Your Cart</h2>
              {count === 0 ? (
                <div className="empty-cart">
                  <i className="fa-solid fa-cart-shopping" aria-hidden="true"></i>
                  <p>Your cart is empty.</p>
                  {errors.cart && <p className="field-error">{errors.cart}</p>}
                  <button
                    type="button"
                    className="order-btn"
                    onClick={() => setView("menu")}
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <>
                  <ul className="cart-lines">
                    {MENU.filter((it) => cart[it.id]).map((it) => (
                      <li className="cart-line" key={it.id}>
                        <span className="cart-line-name">{it.name}</span>
                        <span className="cart-line-qty">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => setQty(it.id, cart[it.id] - 1)}
                            aria-label={`Remove one ${it.name}`}
                          >
                            &minus;
                          </button>
                          <span>{cart[it.id]}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => setQty(it.id, cart[it.id] + 1)}
                            aria-label={`Add one ${it.name}`}
                          >
                            +
                          </button>
                        </span>
                        <span className="cart-line-price">
                          Rs {fmtPrice(it.price * cart[it.id])}
                        </span>
                        <button
                          type="button"
                          className="cart-line-remove"
                          onClick={() => setQty(it.id, 0)}
                          aria-label={`Remove ${it.name} from cart`}
                        >
                          &times;
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="cart-totals">
                    <div className="cart-total-row">
                      <span>Subtotal</span>
                      <span className="cart-subtotal-value">Rs {fmtPrice(total)}</span>
                    </div>
                    <div className="cart-total-row">
                      <span>Delivery Fee</span>
                      <span className="cart-delivery-value">Rs {fmtPrice(DELIVERY_CHARGE)}</span>
                    </div>
                    <div className="cart-total-row cart-bill-row">
                      <span>Total Bill</span>
                      <span className="cart-bill-value">
                        Rs {fmtPrice(total + DELIVERY_CHARGE)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </section>

            <form className="checkout-panel checkout-form" onSubmit={submitOrder} noValidate>
              <h2 className="panel-heading">Delivery Details</h2>
              <div className="form-field">
                <label htmlFor="co-name">Name</label>
                <input
                  id="co-name"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={onChange}
                  required
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
              <div className="form-field">
                <label htmlFor="co-phone">Phone</label>
                <input
                  id="co-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  placeholder="03XX-XXXXXXX"
                  value={form.phone}
                  onChange={onChange}
                  required
                />
                {errors.phone && <p className="field-error">{errors.phone}</p>}
              </div>
              <div className="form-field">
                <label htmlFor="co-address">Address</label>
                <textarea
                  id="co-address"
                  name="address"
                  rows={3}
                  className="form-control"
                  placeholder="House / street / city"
                  value={form.address}
                  onChange={onChange}
                  required
                />
                {errors.address && <p className="field-error">{errors.address}</p>}
              </div>
              {belowMin && (
                <div className="min-order" role="alert">
                  <p className="min-order-msg">
                    <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                    <span>
                      Minimum order is Rs. 1000. Please add more items to place
                      order.
                    </span>
                  </p>
                  <div
                    className="min-order-bar"
                    role="progressbar"
                    aria-label="Minimum order progress"
                    aria-valuemin={0}
                    aria-valuemax={MIN_ORDER}
                    aria-valuenow={total}
                  >
                    <span
                      className="min-order-fill"
                      style={{ width: `${minPercent}%` }}
                    ></span>
                  </div>
                  <p className="min-order-text">
                    Add Rs. {fmtPrice(minRemaining)} more to reach minimum order
                    Rs. 1000
                  </p>
                </div>
              )}
              <button
                type="submit"
                className="order-btn place-order-btn"
                disabled={belowMin || count === 0}
              >
                Place Order
              </button>
              {count === 0 && (
                <p className="form-hint">
                  Add items to your cart before placing the order.
                </p>
              )}
              <button
                type="button"
                className="back-link"
                onClick={() => setView("menu")}
              >
                &larr; Back to Menu
              </button>
            </form>
          </div>
        </>
      )}

      {/* ---------- 3. PAYMENT ---------- */}
      {view === "payment" && (
        <>
          <h1 className="order-title">Payment Method</h1>
          <p className="order-subtitle">
            Choose how you would like to pay for your order.
          </p>
          <div className="payment-grid">
            <div className="pay-methods">
              {PAY_METHODS.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  data-pay={m.id}
                  className={`pay-method${pay.method === m.id ? " selected" : ""}`}
                  onClick={() => selectMethod(m.id)}
                  aria-pressed={pay.method === m.id}
                >
                  <span className="pay-method-icon">
                    <i className={`fa-solid ${m.icon}`} aria-hidden="true"></i>
                  </span>
                  <span className="pay-method-text">
                    <span className="pay-method-title">{m.name}</span>
                    <span className="pay-method-desc">{m.desc}</span>
                  </span>
                  <span className="pay-method-check" aria-hidden="true">
                    <i className="fa-solid fa-circle-check"></i>
                  </span>
                </button>
              ))}

              {/* ---------- JazzCash detail ---------- */}
              {pay.method === "jazzcash" && (
                <div className="pay-fields">
                  <div className="form-field">
                    <label htmlFor="pay-jazz">JazzCash Mobile Number</label>
                    <input
                      id="pay-jazz"
                      name="jazz"
                      type="tel"
                      inputMode="numeric"
                      className="form-control"
                      placeholder="03XX-XXXXXXX"
                      value={pay.jazz}
                      onChange={onPayChange}
                    />
                    {payErrors.jazz && <p className="field-error">{payErrors.jazz}</p>}
                  </div>
                  <p className="form-hint">
                    Enter your JazzCash mobile number and confirm below.
                  </p>
                </div>
              )}

              {/* ---------- Card detail ---------- */}
              {pay.method === "card" && (
                <div className="pay-fields">
                  <div className="form-field">
                    <label htmlFor="pay-card-number">Card Number</label>
                    <input
                      id="pay-card-number"
                      name="cardNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      className="form-control"
                      placeholder="1234 5678 9012 3456"
                      value={pay.cardNumber}
                      onChange={onPayChange}
                    />
                    {payErrors.cardNumber && (
                      <p className="field-error">{payErrors.cardNumber}</p>
                    )}
                  </div>
                  <div className="form-field">
                    <label htmlFor="pay-card-name">Card Holder Name</label>
                    <input
                      id="pay-card-name"
                      name="cardName"
                      type="text"
                      autoComplete="cc-name"
                      className="form-control"
                      placeholder="Name on card"
                      value={pay.cardName}
                      onChange={onPayChange}
                    />
                    {payErrors.cardName && (
                      <p className="field-error">{payErrors.cardName}</p>
                    )}
                  </div>
                  <div className="pay-card-row">
                    <div className="form-field">
                      <label htmlFor="pay-card-expiry">Expiry Date</label>
                      <input
                        id="pay-card-expiry"
                        name="cardExpiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        className="form-control"
                        placeholder="MM/YY"
                        value={pay.cardExpiry}
                        onChange={onPayChange}
                      />
                      {payErrors.cardExpiry && (
                        <p className="field-error">{payErrors.cardExpiry}</p>
                      )}
                    </div>
                    <div className="form-field">
                      <label htmlFor="pay-card-cvv">CVV</label>
                      <input
                        id="pay-card-cvv"
                        name="cardCvv"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        className="form-control"
                        placeholder="123"
                        value={pay.cardCvv}
                        onChange={onPayChange}
                      />
                      {payErrors.cardCvv && (
                        <p className="field-error">{payErrors.cardCvv}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ---------- order summary (after a method is selected) ---------- */}
            {pay.method && (
              <aside className="checkout-panel summary-card">
                <h2 className="panel-heading">Order Summary</h2>
                <p className="summary-count">
                  {count} {count === 1 ? "item" : "items"} in your cart
                </p>
                <div className="summary-row">
                  <span>Total Bill</span>
                  <span>Rs {fmtPrice(total)}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Charges</span>
                  <span>Rs {fmtPrice(DELIVERY_CHARGE)}</span>
                </div>
                <div className="summary-row grand">
                  <span>Grand Total</span>
                  <span>Rs {fmtPrice(total + DELIVERY_CHARGE)}</span>
                </div>
                <button
                  type="button"
                  className="order-btn place-order-btn confirm-pay-btn"
                  onClick={confirmPay}
                >
                  Confirm Order &amp; Pay
                </button>
              </aside>
            )}
          </div>
          <button
            type="button"
            className="back-link payment-back"
            onClick={() => setView("checkout")}
          >
            &larr; Back to Checkout
          </button>
        </>
      )}

      {/* ---------- 4. SUCCESS ---------- */}
      {view === "success" && lastOrder && (
        <div className="success-box">
          <i className="fa-solid fa-circle-check success-icon" aria-hidden="true"></i>
          <p className="success-message">
            Order Placed Successfully! Your Order ID is{" "}
            <strong className="order-id">#{lastOrder.id}</strong>
          </p>
          <div className="success-meta">
            <p>
              <i className="fa-solid fa-wallet" aria-hidden="true"></i>
              Payment Method: <strong>{lastOrder.method}</strong>
            </p>
            <p>
              <i className="fa-solid fa-clock" aria-hidden="true"></i>
              Estimated Delivery Time: <strong>30-40 mins</strong>
            </p>
          </div>
          <div className="success-summary">
            <p>
              {lastOrder.count} {lastOrder.count === 1 ? "item" : "items"} &middot;
              Rs {fmtPrice(lastOrder.total)}
            </p>
            <p>
              Grand Total Rs {fmtPrice(lastOrder.grand)} (incl. Rs{" "}
              {fmtPrice(lastOrder.delivery)} delivery)
            </p>
            <p>
              {lastOrder.customer.name} &middot; {lastOrder.customer.phone}
            </p>
            <p>{lastOrder.customer.address}</p>
          </div>
          <button type="button" className="order-btn" onClick={resetFlow}>
            Order Again
          </button>
        </div>
      )}
    </>
  );
}
