// FrameShip Studio — Shared Multi-Page Interactions
document.documentElement.classList.add("js");

// Scroll progress bar
const scrollBar = document.getElementById("scroll-bar");
function updateScrollBar() {
  if (!scrollBar) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = Math.max(0, Math.min(1, window.scrollY / max));
  scrollBar.style.transform = `scaleX(${p})`;
}
window.addEventListener("scroll", updateScrollBar, { passive: true });
updateScrollBar();

// Mobile nav drawer toggle
const menuBtn = document.getElementById("mobile-menu-btn");
const mobileDrawer = document.getElementById("mobile-drawer");
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!open));
    mobileDrawer.hidden = open;
  });
}

// Progressive scroll reveal
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-pending");
          entry.target.classList.add("is-shown");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
  );
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.94) {
      el.classList.add("is-pending");
      io.observe(el);
    }
  });
}

// Helper for localized UI copy
function tr(key, fallback) {
  if (window.FrameShipI18n && typeof window.FrameShipI18n.t === "function") {
    const v = window.FrameShipI18n.t(key);
    if (v && v !== key) return v;
  }
  return fallback;
}

// 1-click Copy Email button
document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  btn.addEventListener("click", () => {
    navigator.clipboard?.writeText("tamlokyan0204@gmail.com").then(() => {
      btn.textContent = tr("common.js.copied", "Copied!");
      setTimeout(() => {
        btn.textContent = tr("book.contact.copyBtn", "Copy email");
      }, 2000);
    }).catch(() => {});
  });
});

// Pre-select package from URL query (?plan=...) on book.html
const planSelect = document.getElementById("f-plan");
if (planSelect) {
  const params = new URLSearchParams(window.location.search);
  const qPlan = params.get("plan");
  if (qPlan) {
    Array.from(planSelect.options).forEach((opt) => {
      if (opt.value.toLowerCase().includes(qPlan.toLowerCase())) {
        planSelect.value = opt.value;
      }
    });
  }
}

// Direct FormSubmit enquiry handler with mailto fallback
const form = document.getElementById("enquiry-form");
const submitBtn = document.getElementById("submit-btn");
const submitLabel = document.getElementById("submit-label");
const statusEl = document.getElementById("delivery-hint");
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("f-email")?.value.trim() || "";
    const url = document.getElementById("f-url")?.value.trim() || "";
    const plan = document.getElementById("f-plan")?.value || "";
    const model = document.getElementById("f-model")?.value || "Not sure yet";
    const notes = document.getElementById("f-notes")?.value.trim() || "";

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = tr("common.js.sending", "Sending...");
    if (statusEl) {
      statusEl.className = "form-status";
      statusEl.textContent = tr("common.js.sendingHint", "Sending your brief directly to FrameShip...");
    }

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `FrameShip Inquiry: ${plan}`,
          email,
          product_url: url,
          package: plan,
          film_model: model,
          language: window.FrameShipI18n?.getLang?.() || "en",
          notes: notes || "(none)",
        }),
      });
      if (!res.ok) throw new Error("FormSubmit HTTP " + res.status);
      if (statusEl) {
        statusEl.className = "form-status form-status--ok";
        statusEl.textContent = tr("common.js.sentOk", "Received! Expect a reply (or your 10s preview) within 12 hours.");
      }
      if (submitLabel) submitLabel.textContent = tr("common.js.sentBtn", "Request sent");
      form.reset();
    } catch (err) {
      const subject = encodeURIComponent(`FrameShip Inquiry: ${plan}`);
      const body = encodeURIComponent(`From: ${email}\nProduct URL: ${url}\nPackage: ${plan}\nPreferred Model: ${model}\n\nNotes:\n${notes}`);
      if (statusEl) {
        statusEl.className = "form-status form-status--err";
        statusEl.textContent = tr("common.js.sentFallback", "Direct submit unavailable — opening pre-filled email to tamlokyan0204@gmail.com.");
      }
      window.location.href = `mailto:tamlokyan0204@gmail.com?subject=${subject}&body=${body}`;
    } finally {
      setTimeout(() => {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = tr("common.js.sendBtn", "Send request directly");
      }, 2500);
    }
  });
}
