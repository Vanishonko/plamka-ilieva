(() => {
  "use strict";

  const body = document.body;
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");
  const navLabel = navToggle ? navToggle.querySelector("[data-nav-label]") : null;
  const main = document.getElementById("main");
  const footer = document.querySelector(".site-footer");
  const mobileQuery = window.matchMedia("(max-width: 1020px)");

  /* Header state -------------------------------------------------------- */
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 4);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* Mobile navigation --------------------------------------------------- */
  let navOpen = false;

  const setNav = (open, restoreFocus) => {
    if (!navToggle || !nav) return;
    navOpen = open;
    navToggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    body.classList.toggle("nav-open", open);

    if (navLabel) navLabel.textContent = open ? "Затвори" : "Меню";
    if (main) main.inert = open;
    if (footer) footer.inert = open;

    if (open) {
      const firstLink = nav.querySelector("a");
      window.setTimeout(() => {
        if (firstLink) firstLink.focus();
      }, 80);
    } else if (restoreFocus) {
      navToggle.focus();
    }
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => setNav(!navOpen));

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (navOpen) setNav(false, false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navOpen) {
        setNav(false, true);
      }
    });

    const handleBreakpoint = (event) => {
      if (!event.matches && navOpen) setNav(false, false);
    };

    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", handleBreakpoint);
    } else if (mobileQuery.addListener) {
      mobileQuery.addListener(handleBreakpoint);
    }
  }

  /* Lightbox ------------------------------------------------------------ */
  const dialog = document.querySelector("[data-lightbox-dialog]");

  if (dialog && typeof dialog.showModal === "function") {
    const items = Array.from(document.querySelectorAll("[data-lightbox]"));
    const image = dialog.querySelector("[data-lightbox-image]");
    const counter = dialog.querySelector("[data-lightbox-counter]");
    const caption = dialog.querySelector("[data-lightbox-caption]");
    const closeButton = dialog.querySelector("[data-lightbox-close]");
    const prevButton = dialog.querySelector("[data-lightbox-prev]");
    const nextButton = dialog.querySelector("[data-lightbox-next]");
    const total = items.length;
    let index = 0;
    let opener = null;

    const pad = (number) => String(number).padStart(2, "0");

    const preload = (position) => {
      if (!total) return;
      const item = items[(position + total) % total];
      if (!item) return;
      const preloadImage = new Image();
      preloadImage.src = item.dataset.full || item.href;
    };

    const showImage = (position) => {
      if (!total) return;
      index = (position + total) % total;
      const item = items[index];

      image.src = item.dataset.full || item.href;
      image.alt = item.dataset.alt || "";
      counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
      caption.textContent = item.dataset.alt || "";

      preload(index + 1);
      preload(index - 1);
    };

    items.forEach((item) => {
      item.addEventListener("click", (event) => {
        event.preventDefault();
        opener = item;
        showImage(Number(item.dataset.index) || 0);

        if (!dialog.open) {
          dialog.showModal();
          body.classList.add("lightbox-open");
        }

        if (closeButton) closeButton.focus();
      });
    });

    if (closeButton) {
      closeButton.addEventListener("click", () => dialog.close());
    }

    if (prevButton) {
      prevButton.addEventListener("click", () => showImage(index - 1));
    }

    if (nextButton) {
      nextButton.addEventListener("click", () => showImage(index + 1));
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.classList.contains("lightbox__stage")) {
        dialog.close();
      }
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showImage(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showImage(index + 1);
      }
    });

    dialog.addEventListener("close", () => {
      body.classList.remove("lightbox-open");
      image.removeAttribute("src");
      image.alt = "";
      if (opener) opener.focus();
    });
  }

  /* Contact form -------------------------------------------------------- */
  const form = document.querySelector("[data-contact-form]");

  if (form) {
    const status = form.querySelector("[data-form-status]");
    const submit = form.querySelector("[data-submit]");
    const submitLabel = form.querySelector("[data-submit-label]");

    const showStatus = (message, type) => {
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.classList.remove("is-success", "is-error");
      status.classList.add(`is-${type}`);
    };

    const params = new URLSearchParams(window.location.search);

    if (params.get("sent") === "1") {
      showStatus("Благодарим Ви! Запитването беше изпратено.", "success");
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      if (submit) submit.disabled = true;
      if (submitLabel) submitLabel.textContent = "Изпращане…";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "text/html" },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        form.reset();
        showStatus("Благодарим Ви! Запитването беше изпратено.", "success");
      } catch (error) {
        console.error("Contact form submission failed:", error);
        showStatus(
          "Не успяхме да изпратим запитването. Моля, опитайте отново или се свържете с нас по телефона.",
          "error"
        );
      } finally {
        if (submit) submit.disabled = false;
        if (submitLabel) submitLabel.textContent = "Изпрати запитване";
      }
    });
  }
})();
