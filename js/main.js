/* main.js – theme, nav, typing, reveal, ripple, filter, form, back-to-top */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme (initial value is set by the inline script in <head> to avoid a flash) */
  const root = document.documentElement;
  const themeBtn = $("#theme");
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.setAttribute("aria-pressed", t === "dark");
    themeBtn.setAttribute(
      "aria-label",
      t === "dark" ? "Switch to light mode" : "Switch to dark mode",
    );
    $('meta[name="theme-color"]').content =
      t === "dark" ? "#000000" : "#EEEEEE";
  };
  setTheme(root.dataset.theme || "dark");
  themeBtn.addEventListener("click", () => {
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(t);
    try {
      localStorage.setItem("theme", t);
    } catch (e) {
      /* storage blocked */
    }
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (err) {
      /* ignore */
    }
    if (!saved) setTheme(e.matches ? "dark" : "light");
  });

  /* Mobile menu */
  const burger = $("#burger"),
    menu = $("#menu");
  const toggleMenu = (open) => {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () =>
    toggleMenu(!menu.classList.contains("open")),
  );
  $$("a", menu).forEach((a) =>
    a.addEventListener("click", () => toggleMenu(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
  });

  /* Typing effect */
  const typed = $("#typed");
  if (typed) {
    const words = typed.dataset.words.split("|");
    if (reduce) {
      typed.textContent = words[0];
    } else {
      let w = 0,
        c = 0,
        del = false;
      const tick = () => {
        const word = words[w];
        typed.textContent = word.slice(0, c);
        c += del ? -1 : 1;
        let wait = del ? 40 : 85;
        if (!del && c > word.length) {
          del = true;
          wait = 1500;
        } else if (del && c < 0) {
          del = false;
          w = (w + 1) % words.length;
          c = 0;
          wait = 350;
        }
        setTimeout(tick, wait);
      };
      tick();
    }
  }

  /* Scroll reveal */
  const io =
    "IntersectionObserver" in window &&
    new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 },
    );
  $$(".reveal").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((n) =>
      n.classList.contains("reveal"),
    );
    if (!reduce && sibs.length > 1)
      el.style.transitionDelay = `${(sibs.indexOf(el) % 3) * 90}ms`;
    io ? io.observe(el) : el.classList.add("in");
  });

  /* Button ripple */
  $$(".btn").forEach((b) =>
    b.addEventListener("click", (e) => {
      if (reduce) return;
      const r = b.getBoundingClientRect(),
        d = Math.max(r.width, r.height);
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s);
      setTimeout(() => s.remove(), 600);
    }),
  );

  /* Project filter */
  const filters = $$(".filters button");
  if (filters.length) {
    const cards = $$("[data-cat]"),
      empty = $("#empty");
    filters.forEach((btn) =>
      btn.addEventListener("click", () => {
        filters.forEach((b) => {
          b.classList.toggle("on", b === btn);
          b.setAttribute("aria-pressed", b === btn);
        });
        let shown = 0;
        cards.forEach((c) => {
          const ok = btn.dataset.f === "all" || c.dataset.cat === btn.dataset.f;
          c.hidden = !ok;
          if (ok) shown++;
        });
        empty.hidden = shown > 0;
      }),
    );
  }

  /* Contact form validation */
  const form = $("#form");
  if (form) {
    const rules = {
      name: (v) =>
        v.trim().length >= 2 ? "" : "Enter your name (at least 2 characters).",
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
          ? ""
          : "Enter a valid email address.",
      subject: (v) =>
        v.trim().length >= 3 ? "" : "Enter a subject (at least 3 characters).",
      message: (v) =>
        v.trim().length >= 10
          ? ""
          : "Write a message of at least 10 characters.",
    };
    const check = (el) => {
      const msg = rules[el.name](el.value);
      el.closest(".field").classList.toggle("bad", !!msg);
      $(".err", el.closest(".field")).textContent = msg;
      el.setAttribute("aria-invalid", !!msg);
      return !msg;
    };
    $$("input,textarea", form).forEach((el) =>
      el.addEventListener("blur", () => check(el)),
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fields = $$("input[name],textarea[name]", form).filter(
        (el) => rules[el.name],
      );
      const valid = fields.map(check).every(Boolean);
      if (!valid) {
        fields.find((el) => el.getAttribute("aria-invalid") === "true").focus();
        return;
      }
      const ok = $("#ok");
      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("bad response");
        ok.textContent = "Thanks! Your message was sent. I will reply soon.";
        form.reset();
      } catch (err) {
        ok.textContent =
          "The message could not be sent. Email me directly at mdasifhasan.dev@gmail.com.";
      }
      ok.classList.add("show");
    });
  }

  /* Live preview: smooth, interruptible glide through the page while the image is hovered */
  const easeInOut = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  $$(".proj .shot").forEach((shot) => {
    const frame = $("iframe", shot);
    if (!frame || reduce) return;
    let y = 0,
      raf = 0;
    const range = () =>
      frame.offsetHeight -
      shot.clientHeight /
        (parseFloat(frame.style.getPropertyValue("--s")) || 0.3);
    const glide = (to, ms) => {
      cancelAnimationFrame(raf);
      const from = y,
        t0 = performance.now(),
        dur = Math.max((ms * Math.abs(to - from)) / (range() || 1), 250);
      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        y = from + (to - from) * easeInOut(p);
        frame.style.setProperty("--y", `${y}px`);
        shot.style.setProperty("--p", Math.abs(y) / range());
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    shot.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") glide(-range(), 9000);
    });
    shot.addEventListener("pointerleave", () => glide(0, 1400));
  });

  /* Scale live-preview iframes to fit their card */
  const shots = $$(".shot");
  if (shots.length) {
    const fit = (el) => el.style.setProperty("--s", el.clientWidth / 1280);
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver((es) => es.forEach((en) => fit(en.target)));
      shots.forEach((s) => ro.observe(s));
    } else shots.forEach(fit);
  }

  /* Copy email button */
  $$(".copy-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const label = $("span", btn);
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        label.textContent = "Copied";
        btn.classList.add("done");
      } catch (e) {
        label.textContent = "Press Ctrl+C";
      }
      setTimeout(() => {
        label.textContent = "Copy";
        btn.classList.remove("done");
      }, 1800);
    }),
  );

  /* Back to top + footer year */
  const top = $("#top");
  addEventListener(
    "scroll",
    () => top.classList.toggle("show", scrollY > 500),
    { passive: true },
  );
  top.addEventListener("click", () =>
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }),
  );
  $("#year").textContent = new Date().getFullYear();
})();
