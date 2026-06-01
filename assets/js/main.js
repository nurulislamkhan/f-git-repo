/* ChillguyBD — lightweight interactions. No dependencies.
   Subtle, never bouncy. Everything degrades gracefully. */
(function () {
  "use strict";

  /* ---------- Cart (localStorage, prototype-level) ---------- */
  var CART_KEY = "chillguy_cart";
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); }
  function cartCount() { return getCart().reduce(function (n, i) { return n + (i.qty || 1); }, 0); }
  function paintCount() {
    var n = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n;
      el.style.visibility = n > 0 ? "visible" : "hidden";
    });
  }
  function addToCart(item) {
    var cart = getCart();
    var found = cart.find(function (i) { return i.id === item.id && i.variant === item.variant; });
    if (found) { found.qty += item.qty || 1; }
    else { cart.push({ id: item.id, name: item.name, price: item.price, variant: item.variant || "", qty: item.qty || 1 }); }
    saveCart(cart);
    paintCount();
  }

  /* ---------- Toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<span class="tick">✓</span>' + msg;
    // reflow so transition fires
    void toastEl.offsetWidth;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ---------- Add-to-cart buttons ---------- */
  function bindAddButtons() {
    document.querySelectorAll("[data-add]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var item = {
          id: btn.getAttribute("data-id") || btn.getAttribute("data-add"),
          name: btn.getAttribute("data-name") || "Item",
          price: parseInt(btn.getAttribute("data-price") || "0", 10),
          variant: (document.querySelector("[data-variant].active") || {}).getAttribute
            ? (document.querySelector("[data-variant].active") || document.createElement("i")).getAttribute("data-variant") || ""
            : "",
          qty: parseInt((document.querySelector("[data-qty-input]") || {}).value || "1", 10)
        };
        addToCart(item);
        var label = btn.getAttribute("data-name") || "Added";
        toast(label + " added to bag");
      });
    });
  }

  /* ---------- Quantity stepper ---------- */
  function bindQty() {
    document.querySelectorAll("[data-qty]").forEach(function (wrap) {
      var input = wrap.querySelector("[data-qty-input]");
      wrap.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = parseInt(input.value || "1", 10);
          v += parseInt(b.getAttribute("data-step"), 10);
          if (v < 1) v = 1;
          if (v > 99) v = 99;
          input.value = v;
        });
      });
    });
  }

  /* ---------- Variant selector ---------- */
  function bindVariants() {
    var groups = {};
    document.querySelectorAll("[data-variant]").forEach(function (b) {
      var g = b.getAttribute("data-variant-group") || "default";
      (groups[g] = groups[g] || []).push(b);
      b.addEventListener("click", function () {
        groups[g].forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      });
    });
  }

  /* ---------- Payment option toggle (checkout) ---------- */
  function bindPayOptions() {
    var opts = document.querySelectorAll(".pay-opt");
    opts.forEach(function (opt) {
      opt.addEventListener("click", function () {
        opts.forEach(function (o) { o.classList.remove("active"); });
        opt.classList.add("active");
        var r = opt.querySelector("input[type=radio]");
        if (r) r.checked = true;
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  function bindReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Sticky mobile buy bar (PDP) ---------- */
  function bindBuyBar() {
    var bar = document.querySelector(".buybar");
    var anchor = document.querySelector("[data-buy-anchor]");
    if (!bar || !anchor) return;
    if (!("IntersectionObserver" in window)) { return; }
    var io = new IntersectionObserver(function (entries) {
      // show bar once the primary CTA has scrolled out of view
      bar.classList.toggle("show", !entries[0].isIntersecting);
    }, { threshold: 0 });
    io.observe(anchor);
  }

  /* ---------- Mobile nav ---------- */
  function bindMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".mobile-menu");
    if (!toggle || !panel) return;
    toggle.addEventListener("click", function () {
      var open = panel.toggleAttribute("hidden");
      toggle.setAttribute("aria-expanded", String(!open));
    });
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { panel.setAttribute("hidden", ""); });
    });
  }

  /* ---------- Gallery thumbs (PDP) ---------- */
  function bindGallery() {
    var main = document.querySelector("[data-gallery-main]");
    var thumbs = document.querySelectorAll("[data-gallery-thumb]");
    if (!main || !thumbs.length) return;
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () {
        thumbs.forEach(function (x) { x.classList.remove("active"); });
        t.classList.add("active");
        var src = t.querySelector("img").getAttribute("src");
        main.querySelector("img").setAttribute("src", src);
      });
    });
  }

  /* ---------- Year ---------- */
  function bindYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintCount();
    bindAddButtons();
    bindQty();
    bindVariants();
    bindPayOptions();
    bindReveal();
    bindBuyBar();
    bindMenu();
    bindGallery();
    bindYear();
  });
})();
