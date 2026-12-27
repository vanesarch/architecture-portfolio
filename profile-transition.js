const aboutPage = new URL("./about.html", document.baseURI);
const onAboutPage = location.pathname === aboutPage.pathname;
const profileOriginKey = "portfolio-profile-origin";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

window.addEventListener("pageswap", ({ activation, viewTransition }) => {
  if (viewTransition && activation?.entry?.url !== aboutPage.href) {
    viewTransition.skipTransition();
  }
});

if (onAboutPage) {
  prepareProfileArrival();
} else {
  function followOldAboutLink() {
    if (location.hash === "#about") location.replace(aboutPage.href);
  }

  followOldAboutLink();
  window.addEventListener("hashchange", followOldAboutLink);

  document.addEventListener("click", (event) => {
    if (reducedMotion.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest('.site-header a[href="./about.html"]')) return;

    const avatar = document.querySelector(".profile-entry img").getBoundingClientRect();
    try {
      sessionStorage.setItem(profileOriginKey, JSON.stringify({
        x: avatar.left + avatar.width / 2,
        y: avatar.top + avatar.height / 2,
        size: avatar.width,
        time: Date.now(),
      }));
    } catch {
      // Navigation also works when session storage is unavailable.
    }
  });
}

function prepareProfileArrival() {
  const root = document.documentElement;
  let origin;
  try {
    const stored = sessionStorage.getItem(profileOriginKey);
    sessionStorage.removeItem(profileOriginKey);
    const candidate = JSON.parse(stored);
    if (candidate && Date.now() - candidate.time < 10000) origin = candidate;
  } catch {
    // A directly opened profile uses the page's standard entrance animation.
  }

  if (reducedMotion.matches) return;
  if (origin) {
    root.style.setProperty("--profile-origin-x", `${origin.x}px`);
    root.style.setProperty("--profile-origin-y", `${origin.y}px`);
    root.classList.add("profile-from-avatar", "profile-portrait-pending");
    window.addEventListener("load", () => requestAnimationFrame(() => {
      if (root.classList.contains("profile-portrait-pending")) revealPortrait(origin);
    }), { once: true });
  }

  window.addEventListener("pagereveal", ({ viewTransition }) => {
    if (!viewTransition) return;
    root.classList.add("profile-shared-transition");
    root.classList.remove("profile-portrait-pending");
    viewTransition.ready.catch(() => {
      root.classList.remove("profile-shared-transition");
      if (origin) revealPortrait(origin);
    });
  });
}

function revealPortrait(origin) {
  document.documentElement.classList.remove("profile-portrait-pending");
  const portrait = document.querySelector(".profile-cutout");
  if (!portrait?.animate || reducedMotion.matches) return;

  const bounds = portrait.getBoundingClientRect();
  const x = origin.x - bounds.left - bounds.width / 2;
  const y = origin.y - bounds.top - bounds.height / 2;
  const scale = origin.size / bounds.width;
  portrait.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0.35 },
    { transform: "none", opacity: 1 },
  ], { duration: 680, easing: "cubic-bezier(.2,.68,.32,1)" });
}
