/* Checkout + sandbox payment gateway simulation.
   In production: the backend creates the gateway order (amount set server-side), the provider's hosted
   checkout collects card/UPI details, and the payment is marked successful only after signature + webhook verification. */
(function () {
  const root = document.getElementById("checkout-root");
  const STATES = ["Andhra Pradesh", "Karnataka", "Kerala", "Maharashtra", "Tamil Nadu", "Telangana", "Delhi", "Gujarat", "West Bengal", "Other"];
  const ORD_KEY = "cs_orders";
  const orders = () => CS.store.get(ORD_KEY, []);
  const saveOrder = (o) => { const list = orders().filter((x) => x.id !== o.id); list.unshift(o); CS.store.set(ORD_KEY, list); };

  const retryId = CS.qs("retry");
  const retryOrder = retryId ? orders().find((o) => o.id === retryId) : null;
  const pct = CS.store.get("cs_coupon_pct", 0);
  const items = retryOrder ? retryOrder.items : CS.cart.items().map((i) => {
    const p = CS.find(i.id);
    return { id: i.id, name: p.name, img: p.img, qty: i.qty, mode: i.mode, color: i.color, unit: CS.cart.unit(i) };
  });

  if (!items.length) {
    root.innerHTML = `<div class="empty" style="margin-bottom:96px"><i class="ph ph-shopping-bag"></i><h3>Nothing to check out</h3><p>Your cart is empty.</p><a class="btn btn-primary" href="shop.html">Go to shop</a></div>`;
    return;
  }

  const totals = retryOrder ? retryOrder.totals : CS.cart.totals(pct);
  const c = (retryOrder && retryOrder.customer) || CS.store.get("cs_customer", {});
  const f = (id, label, opts = {}) => `<div class="field ${opts.full ? "full" : ""}"><label for="${id}">${label}</label>
    <input class="input" id="${id}" name="${id}" value="${CS.esc(c[id] || "")}" ${opts.attrs || ""} data-validate="${opts.v ?? "required"}">
    ${opts.help ? `<span class="help">${opts.help}</span>` : ""}<span class="err">${opts.err || "This field is required."}</span></div>`;

  root.innerHTML = `<div class="cart-layout">
    <form class="panel" id="details" novalidate>
      <h3>Contact details</h3>
      <div class="form-grid">
        ${f("name", "Full name", { attrs: 'autocomplete="name"' })}
        ${f("phone", "Mobile number", { attrs: 'autocomplete="tel" inputmode="tel" placeholder="98xxxxxxxx"', v: "required phone", err: "Enter a valid 10 digit Indian mobile number." })}
        ${f("email", "Email", { full: true, attrs: 'type="email" autocomplete="email"', v: "required email", err: "Enter a valid email address.", help: "Payment confirmation and receipt are sent here." })}
        ${f("company", "Company (optional)", { full: true, v: "", attrs: 'autocomplete="organization"' })}
      </div>
      <h3 style="margin-top:32px">Billing &amp; delivery address</h3>
      <div class="form-grid">
        ${f("address", "Address", { full: true, attrs: 'autocomplete="street-address"' })}
        ${f("city", "City", { attrs: 'autocomplete="address-level2"' })}
        ${f("pincode", "PIN code", { attrs: 'inputmode="numeric" maxlength="6" autocomplete="postal-code"', v: "required pincode", err: "Enter a valid 6 digit PIN code." })}
        <div class="field"><label for="state">State</label><select class="input" id="state" data-validate="required">
          <option value="">Select state</option>${STATES.map((s) => `<option ${c.state === s ? "selected" : ""}>${s}</option>`).join("")}</select><span class="err">Select your state.</span></div>
        ${f("gstin", "GSTIN (optional)", { v: "", attrs: 'placeholder="For business purchases"' })}
      </div>
      <label class="check" style="margin-top:24px"><input type="checkbox" id="agree" data-validate="required">
        <span>I agree to the <a href="terms.html" style="text-decoration:underline">terms of use</a> and the <a href="refund-policy.html" style="text-decoration:underline">refund &amp; cancellation policy</a>.</span></label>
      <div class="field" style="margin-top:-2px"><span class="err">Please accept the terms to continue.</span></div>
    </form>
    <aside class="panel summary">
      <h3>Order summary</h3>
      ${items.map((i) => `<div class="mini-item">${CS.media(i.img, "", "", "")}<div><div>${CS.esc(i.name)} x ${i.qty}</div><div class="meta">${i.mode === "booking" ? "Reservation" : "Full payment"}${i.color ? " | " + CS.esc(i.color) : ""}</div></div><strong>${CS.inr(i.unit * i.qty)}</strong></div>`).join("")}
      <div style="border-top:1px solid var(--line);margin-top:10px;padding-top:6px">
        <div class="sum-row"><span>Subtotal</span><span>${CS.inr(totals.sub)}</span></div>
        ${totals.discount ? `<div class="sum-row" style="color:var(--success)"><span>Discount</span><span>&minus;${CS.inr(totals.discount)}</span></div>` : ""}
        <div class="sum-row"><span>Includes GST (18%)</span><span>${CS.inr(totals.gst)}</span></div>
        <div class="sum-row total"><span>Total</span><span>${CS.inr(totals.total)}</span></div>
      </div>
      <button class="btn btn-primary btn-lg btn-block" id="pay-btn" style="margin-top:18px"><i class="ph ph-lock-key"></i>Pay ${CS.inr(totals.total)}</button>
      <div class="secure-note"><i class="ph-fill ph-shield-check"></i>You will complete payment on the gateway's secure page. We never see or store card details.</div>
      <div class="pay-logos"><span>UPI</span><span>VISA</span><span>MASTERCARD</span><span>RUPAY</span><span>NETBANKING</span><span>WALLETS</span></div>
    </aside></div>`;

  /* ---------- gateway modal ---------- */
  const pg = document.getElementById("pg");
  let order = retryOrder || null, method = "UPI";

  function openGateway() {
    document.getElementById("pg-order").textContent = order.gatewayOrder;
    document.getElementById("pg-amt").textContent = CS.inr(order.totals.total);
    document.getElementById("pg-pay").textContent = "Pay " + CS.inr(order.totals.total);
    pg.classList.add("open");
    drawQR();
    setTimeout(() => document.getElementById("pg-close").focus(), 50);
  }
  function closeGateway() { pg.classList.remove("open"); document.getElementById("pay-btn").focus(); }

  document.getElementById("pay-btn").addEventListener("click", () => {
    const form = document.getElementById("details");
    if (!CS.validate(form)) return;
    const customer = {};
    ["name", "phone", "email", "company", "address", "city", "pincode", "state", "gstin"].forEach((k) => (customer[k] = document.getElementById(k).value.trim()));
    CS.store.set("cs_customer", customer);
    // A real backend creates this order with the gateway; the amount cannot be altered in the browser.
    if (!order) order = { id: CS.uid("CS-"), gatewayOrder: "order_" + Math.random().toString(36).slice(2, 16), date: new Date().toISOString(), items, totals };
    order.customer = customer;
    order.status = "Pending";
    saveOrder(order);
    openGateway();
  });
  if (retryOrder) setTimeout(openGateway, 300);

  document.getElementById("pg-close").addEventListener("click", closeGateway);
  pg.addEventListener("click", (e) => { if (e.target === pg) closeGateway(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pg.classList.contains("open")) closeGateway(); });

  const LABELS = { upi: "UPI", card: "Card", nb: "Netbanking", wallet: "Wallet" };
  document.getElementById("pg-methods").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll("#pg-methods button").forEach((x) => x.setAttribute("aria-selected", x === b));
    document.querySelectorAll(".pg-pane").forEach((p) => p.classList.toggle("active", p.dataset.pane === b.dataset.pane));
    method = LABELS[b.dataset.pane];
  });
  ["upi-apps", "banks", "wallets"].forEach((id) => document.getElementById(id).addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));

  // Card input formatting
  const cnum = document.getElementById("cnum"), cexp = document.getElementById("cexp");
  cnum.addEventListener("input", () => { cnum.value = cnum.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "); });
  cexp.addEventListener("input", () => { let v = cexp.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); cexp.value = v; });

  const luhn = (n) => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; };
  const mark = (el, ok) => { el.closest(".field").classList.toggle("invalid", !ok); return ok; };

  function validMethod() {
    if (method === "UPI") {
      const v = document.getElementById("vpa");
      const val = v.value.trim();
      return mark(v, val === "" || /^[\w.\-]{2,}@[a-z]{2,}$/i.test(val));
    }
    if (method === "Card") {
      const n = cnum.value.replace(/\s/g, "");
      const [mm, yy] = cexp.value.split("/").map(Number);
      const now = new Date(), expOk = mm >= 1 && mm <= 12 && yy !== undefined && new Date(2000 + yy, mm) > now;
      const ok = [mark(cnum, n.length >= 15 && luhn(n)), mark(cexp, !!expOk), mark(document.getElementById("ccvv"), /^\d{3,4}$/.test(document.getElementById("ccvv").value)), mark(document.getElementById("cname"), document.getElementById("cname").value.trim().length > 1)];
      return ok.every(Boolean);
    }
    return true;
  }

  document.getElementById("pg-pay").addEventListener("click", () => {
    if (!validMethod()) return;
    const outcome = document.querySelector('input[name="sim"]:checked').value;
    const proc = document.getElementById("pg-proc");
    proc.classList.add("show");
    document.getElementById("proc-title").textContent = method === "UPI" ? "Waiting for UPI approval" : "Processing payment";
    setTimeout(() => {
      document.getElementById("proc-title").textContent = "Verifying payment";
      document.getElementById("proc-sub").textContent = "Confirming the payment signature with the gateway.";
    }, 1300);
    setTimeout(() => {
      order.status = outcome;
      order.method = method + (method === "Card" ? " ending " + cnum.value.replace(/\s/g, "").slice(-4) : "");
      order.paymentId = outcome === "Failed" ? null : "pay_" + Math.random().toString(36).slice(2, 16);
      order.attempts = (order.attempts || 0) + 1;
      order.updated = new Date().toISOString();
      if (outcome === "Failed") order.failureReason = "Payment declined by the issuing bank (sandbox).";
      saveOrder(order);
      if (outcome !== "Failed") { CS.cart.clear(); CS.store.set("cs_coupon_pct", 0); CS.store.set("cs_coupon", ""); }
      location.href = "order-status.html?order=" + encodeURIComponent(order.id);
    }, 2600);
  });

  // Decorative sandbox QR pattern
  function drawQR() {
    const cv = document.getElementById("qr"), ctx = cv.getContext("2d"), n = 25, s = cv.width / n;
    let seed = [...order.gatewayOrder].reduce((a, ch) => a + ch.charCodeAt(0), 7);
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = "#0e1320";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rnd() > 0.52) ctx.fillRect(x * s, y * s, s, s);
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => {
      ctx.fillStyle = "#0e1320"; ctx.fillRect(x * s, y * s, 7 * s, 7 * s);
      ctx.fillStyle = "#fff"; ctx.fillRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s);
      ctx.fillStyle = "#0e1320"; ctx.fillRect((x + 2) * s, (y + 2) * s, 3 * s, 3 * s);
    });
  }
})();
