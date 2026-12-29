/* ==========================================================================
   AegisVault — Static Showcase Interactions (Vanilla JS, Zero Dependencies)
   ========================================================================== */

(() => {
  "use strict";

  // تفعيل وضع العرض متعدد الصفحات عند نجاح تحميل الـ JS
  document.documentElement.classList.add("js-ready");

  const pages = Array.from(document.querySelectorAll(".page-view[data-page]"));
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const navToggle = document.querySelector("[data-nav-toggle]");
  const primaryNav = document.getElementById("primary-nav");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const threatRows = Array.from(
    document.querySelectorAll(".data-table tbody tr[data-category]"),
  );
  const copyEmailBtns = Array.from(
    document.querySelectorAll("[data-copy-email]"),
  );
  const yearEl = document.querySelector("[data-year]");

  const validPageIds = new Set(pages.map((p) => p.dataset.page));
  const DEFAULT_PAGE = "overview";

  // ------------------------------------------------------------------------
  // 1. تحديث السنة تلقائياً
  // ------------------------------------------------------------------------
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ------------------------------------------------------------------------
  // 2. إدارة التنقل بين الصفحات (Hash Routing)
  // ------------------------------------------------------------------------
  function setMobileMenu(open) {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  }

  function showPage(pageId, { updateHash = false, scrollTop = true } = {}) {
    const target = validPageIds.has(pageId) ? pageId : DEFAULT_PAGE;

    pages.forEach((section) => {
      const isActive = section.dataset.page === target;
      section.classList.toggle("is-active", isActive);
      section.hidden = !isActive;
    });

    navLinks.forEach((link) => {
      const isCurrent = link.dataset.nav === target;
      if (link.closest(".primary-nav")) {
        if (isCurrent) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.pushState(null, "", `#${target}`);
    }

    setMobileMenu(false);

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function getPageFromHash() {
    const raw = window.location.hash.replace(/^#/, "").trim();
    return validPageIds.has(raw) ? raw : DEFAULT_PAGE;
  }

  // ربط روابط التنقل
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetPage = link.dataset.nav;
      if (!targetPage || !validPageIds.has(targetPage)) return;
      e.preventDefault();
      showPage(targetPage, { updateHash: true, scrollTop: true });
    });
  });

  // دعم أزرار الرجوع والتقدم في المتصفح
  window.addEventListener("hashchange", () => {
    showPage(getPageFromHash(), { updateHash: false, scrollTop: true });
  });

  // إظهار الصفحة الأولى عند التحميل
  showPage(getPageFromHash(), { updateHash: false, scrollTop: false });

  // ------------------------------------------------------------------------
  // 3. قائمة الجوال
  // ------------------------------------------------------------------------
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.contains("is-open");
      setMobileMenu(!isOpen);
    });

    document.addEventListener("click", (e) => {
      if (!primaryNav.classList.contains("is-open")) return;
      if (!primaryNav.contains(e.target) && !navToggle.contains(e.target)) {
        setMobileMenu(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMobileMenu(false);
    });
  }

  // ------------------------------------------------------------------------
  // 4. فلترة مصفوفة التهديدات
  // ------------------------------------------------------------------------
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter || "all";

      filterButtons.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });

      threatRows.forEach((row) => {
        const match = category === "all" || row.dataset.category === category;
        row.hidden = !match;
      });
    });
  });

  // ------------------------------------------------------------------------
  // 5. نسخ البريد الإلكتروني مع إشعار هادئ (Toast)
  // ------------------------------------------------------------------------
  let toastTimer = null;

  function showToast(message) {
    let toast = document.getElementById("av-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "av-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      Object.assign(toast.style, {
        position: "fixed",
        bottom: "20px",
        insetInlineStart: "20px",
        padding: "10px 16px",
        background: "#161c24",
        color: "#e6ebf0",
        border: "1px solid #c59b5f",
        borderRadius: "6px",
        fontSize: "0.9rem",
        zIndex: "3000",
        boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
        opacity: "0",
        transform: "translateY(8px)",
        transition: "opacity 0.18s ease, transform 0.18s ease",
        pointerEvents: "none",
      });
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    clearTimeout(toastTimer);

    requestAnimationFrame(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    });

    toastTimer = setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    // بديل للمتصفحات أو الفتح المحلي (file://)
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  copyEmailBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.copyEmail;
      if (!email) return;

      const originalLabel = btn.textContent;
      try {
        await copyText(email);
        btn.textContent = "تم نسخ البريد";
        showToast(`تم نسخ: ${email}`);
      } catch {
        showToast(`انسخ البريد يدوياً: ${email}`);
      } finally {
        setTimeout(() => {
          btn.textContent = originalLabel;
        }, 1800);
      }
    });
  });
})();
