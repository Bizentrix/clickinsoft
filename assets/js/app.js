/* Clickin Soft demo: shared layout, cart, utilities. Frontend only, data kept in localStorage. */
(function () {
  const P = window.CS_PRODUCTS || [];
  const IMGS = window.CS_IMAGES || {};

  /* ---------- storage (safe) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };

  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const find = (id) => P.find((p) => p.id === id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = (prefix) => prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  const qs = (k) => new URLSearchParams(location.search).get(k);

  /* ---------- media ---------- */
  function media(src, alt, cls = "", fallback = "Clickin Soft") {
    return `<div class="media ${cls}" data-fallback="${esc(fallback)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" class="loading"
      onload="this.classList.remove('loading')" onerror="this.parentNode.classList.add('failed')"></div>`;
  }
  function hydrateMedia(root = document) {
    root.querySelectorAll("[data-img]").forEach((el) => {
      const src = IMGS[el.dataset.img] || el.dataset.img;
      const animate = el.closest(".tile, .hero-mosaic") ? "" : " reveal reveal-img";
      el.outerHTML = media(src, el.dataset.alt || "", el.className + animate, el.dataset.fallback || "Clickin Soft");
    });
  }

  /* ---------- cart ---------- */
  const CART_KEY = "cs_cart";
  const cart = {
    items() { return store.get(CART_KEY, []).filter((i) => find(i.id)); },
    save(items) { store.set(CART_KEY, items); updateCount(); },
    key(i) { return [i.id, i.mode, i.color || ""].join("|"); },
    add(id, { qty = 1, mode = "full", color = "" } = {}) {
      const items = cart.items();
      const k = cart.key({ id, mode, color });
      const ex = items.find((i) => cart.key(i) === k);
      if (ex) ex.qty = Math.min(ex.qty + qty, 10); else items.push({ id, qty, mode, color });
      cart.save(items);
    },
    setQty(k, qty) { const items = cart.items(); const it = items.find((i) => cart.key(i) === k); if (it) it.qty = Math.max(1, Math.min(10, qty)); cart.save(items); },
    remove(k) { cart.save(cart.items().filter((i) => cart.key(i) !== k)); },
    clear() { cart.save([]); },
    unit(i) { const p = find(i.id); return i.mode === "booking" && p.booking ? p.booking : p.price; },
    count() { return cart.items().reduce((a, i) => a + i.qty, 0); },
    totals(discountPct = 0) {
      const sub = cart.items().reduce((a, i) => a + cart.unit(i) * i.qty, 0);
      const discount = Math.round(sub * discountPct / 100);
      const total = sub - discount;
      const gst = Math.round(total - total / 1.18); // prices are inclusive of 18% GST
      return { sub, discount, total, gst, taxable: total - gst };
    },
  };
  function updateCount() {
    document.querySelectorAll("[data-cart-count]").forEach((el) => { const c = cart.count(); el.textContent = c; el.hidden = c === 0; });
  }

  /* ---------- toast ---------- */
  function toast(msg, link) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<i class="ph-fill ph-check-circle"></i><span>${esc(msg)}</span>${link ? `<a href="${link.href}">${esc(link.label)}</a>` : ""}`;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  /* ---------- product card ---------- */
  function productCard(p, i = 0) {
    const div = (window.CS_DIVISIONS[p.division] || {}).label || "";
    const booking = p.booking ? `<div class="price-note">Reserve for ${inr(p.booking)}</div>` : `<div class="price-note">Incl. GST</div>`;
    return `<a class="p-card reveal" style="--i:${i % 4}" href="product.html?id=${p.id}">
      <div style="position:relative">${media(p.img, p.name + " " + p.tagline, "", p.name)}
        ${p.tags && p.tags.length ? `<div class="p-tags"><span class="chip">${esc(p.tags[0])}</span></div>` : ""}</div>
      <div class="p-body">
        <div class="p-div">${esc(div)}</div>
        <div class="p-name">${esc(p.name)}</div>
        <p class="p-sum">${esc(p.summary)}</p>
        <div class="p-foot"><div><div class="price">${inr(p.price)}</div>${booking}</div>
          <span class="link-arrow">View <i class="ph ph-arrow-right"></i></span></div>
      </div></a>`;
  }

  /* ---------- reveal on scroll ---------- */
  let io;
  function reveal(root = document) {
    const els = root.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      // anything a fast scroll jumped past is shown straight away
      document.querySelectorAll(".reveal:not(.in)").forEach((el) => { if (el.getBoundingClientRect().bottom < 0) { el.classList.add("in"); io.unobserve(el); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- count-up numbers ---------- */
  function countUp(root = document) {
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    const ob = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      ob.unobserve(e.target);
      const node = e.target.firstChild, end = +e.target.dataset.count, t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        node.nodeValue = Math.round(end * (1 - Math.pow(1 - k, 3))).toLocaleString("en-IN");
        if (k < 1) requestAnimationFrame(step);
      };
      node.nodeValue = "0"; requestAnimationFrame(step);
    }), { threshold: 0.5 });
    root.querySelectorAll("[data-count]").forEach((e) => ob.observe(e));
  }

  try { localStorage.removeItem("cs_theme"); } catch (e) { /* ignore */ }

  /* ---------- header / footer ---------- */
  const NAV = [
    ["it", "IT Services", "it-services.html"],
    ["drones", "Drones", "drones.html"],
    ["e-mobility", "E-Mobility", "e-mobility.html"],
    ["shop", "Shop", "shop.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"],
  ];

  function header(page) {
    return `<div class="scroll-progress" aria-hidden="true"></div>
    <header class="site-header"><div class="wrap nav">
      <a class="brand" href="index.html" aria-label="Clickin Soft home"><span class="brand-mark">C<span>/</span>S</span>Clickin Soft</a>
      <ul class="nav-links" id="nav-links">
        ${NAV.map(([k, l, h]) => `<li><a href="${h}" ${k === page ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}
      </ul>
      <div class="nav-actions">
        <a class="icon-btn" href="cart.html" aria-label="Cart"><i class="ph ph-shopping-bag"></i><span class="cart-count" data-cart-count hidden>0</span></a>
        <a class="btn btn-dark btn-sm" href="contact.html">Contact sales</a>
        <button class="icon-btn menu-toggle" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links"><i class="ph ph-list"></i></button>
      </div>
    </div></header>`;
  }

  function footer() {
    const y = new Date().getFullYear();
    return `<footer class="site-footer"><div class="wrap">
      <div class="foot-grid">
        <div class="foot-about">
          <a class="brand" href="index.html"><span class="brand-mark">C<span>/</span>S</span>Clickin Soft</a>
          <p>Enterprise software, commercial drones and electric scooters. Designed and built in Hyderabad, India.</p>
          <div class="social">
            <a href="#" aria-label="LinkedIn"><i class="ph ph-linkedin-logo"></i></a>
            <a href="#" aria-label="X"><i class="ph ph-x-logo"></i></a>
            <a href="#" aria-label="YouTube"><i class="ph ph-youtube-logo"></i></a>
            <a href="#" aria-label="Instagram"><i class="ph ph-instagram-logo"></i></a>
          </div>
          <form class="newsletter" id="newsletter" novalidate>
            <label class="sr-only" for="nl-email">Email address</label>
            <input class="input" id="nl-email" type="email" placeholder="Work email" required>
            <button class="btn btn-dark btn-sm" type="submit">Subscribe</button>
          </form>
        </div>
        <div><h5>Divisions</h5><ul>
          <li><a href="it-services.html">IT Services</a></li><li><a href="drones.html">Commercial Drones</a></li>
          <li><a href="e-mobility.html">Electric Scooters</a></li><li><a href="shop.html?cat=accessories">Accessories</a></li></ul></div>
        <div><h5>Company</h5><ul>
          <li><a href="about.html">About us</a></li><li><a href="about.html#careers">Careers</a></li>
          <li><a href="contact.html">Contact</a></li><li><a href="admin.html">Admin panel (demo)</a></li></ul></div>
        <div><h5>Shop</h5><ul>
          <li><a href="shop.html">All products</a></li><li><a href="cart.html">Cart</a></li>
          <li><a href="contact.html?interest=Test%20ride">Book a test ride</a></li><li><a href="contact.html?interest=Drone%20demo">Request a drone demo</a></li></ul></div>
        <div><h5>Policies</h5><ul>
          <li><a href="privacy.html">Privacy policy</a></li><li><a href="terms.html">Terms of use</a></li>
          <li><a href="refund-policy.html">Refund &amp; cancellation</a></li><li><a href="shipping-policy.html">Shipping &amp; delivery</a></li></ul></div>
      </div>
      <div class="foot-bottom">
        <span>&copy; ${y} Clickin Soft Inc. All rights reserved. KPHB, Kukatpally, Hyderabad, Telangana 500072.</span>
        <span>Designed by <a href="https://www.bizentrix.com" target="_blank" rel="noopener">Bizentrix Technologies Private Limited</a></span>
      </div>
    </div></footer>`;
  }

  function mountLayout() {
    const page = document.body.dataset.page || "";
    const h = document.getElementById("site-header");
    const f = document.getElementById("site-footer");
    if (h) h.outerHTML = header(page);
    if (f) f.outerHTML = footer();

    const menuBtn = document.getElementById("menu-btn");
    const links = document.getElementById("nav-links");
    if (menuBtn) menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.innerHTML = open ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
    });
    // header shadow once the page scrolls (sentinel element, no scroll listener)
    const hdr = document.querySelector(".site-header");
    if (hdr && "IntersectionObserver" in window) {
      const s = document.createElement("div");
      s.style.cssText = "position:absolute;top:0;left:0;height:1px;width:1px;pointer-events:none";
      document.body.prepend(s);
      new IntersectionObserver(([e]) => hdr.classList.toggle("scrolled", !e.isIntersecting)).observe(s);
    }

    const nl = document.getElementById("newsletter");
    if (nl) nl.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = nl.querySelector("input").value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { nl.querySelector("input").focus(); toast("Please enter a valid email address."); return; }
      nl.reset(); toast("Subscribed. We will send product news and updates.");
    });
    updateCount();
  }

  /* ---------- enquiries (shared with admin) ---------- */
  function saveEnquiry(data) {
    const list = store.get("cs_enquiries", []);
    const e = { id: uid("ENQ-"), date: new Date().toISOString(), status: "New", notes: "", ...data };
    list.unshift(e); store.set("cs_enquiries", list);
    return e;
  }

  /* ---------- simple form validation ---------- */
  function validate(form) {
    let ok = true;
    form.querySelectorAll("[data-validate]").forEach((input) => {
      const f = input.closest(".field");
      const v = input.type === "checkbox" ? input.checked : input.value.trim();
      let valid = true;
      const rule = input.dataset.validate;
      if (rule.includes("required") && !v) valid = false;
      if (valid && v && rule.includes("email")) valid = /^\S+@\S+\.\S+$/.test(v);
      if (valid && v && rule.includes("phone")) valid = /^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, ""));
      if (valid && v && rule.includes("pincode")) valid = /^[1-9]\d{5}$/.test(v);
      if (f) f.classList.toggle("invalid", !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    });
    return ok;
  }

  window.CS = { products: P, images: IMGS, find, inr, esc, uid, qs, store, cart, toast, media, hydrateMedia, productCard, reveal, saveEnquiry, validate, updateCount };

  document.addEventListener("DOMContentLoaded", () => {
    mountLayout();
    hydrateMedia();
    reveal();
    countUp();
  });
})();
