export function initNavigation() {
  const header = document.querySelector("[data-site-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-navigation]");

  if (!header || !toggle || !navigation) return;

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    navigation.removeAttribute("data-open");
  };

  toggle.addEventListener("click", () => {
    const opening = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(opening));
    navigation.toggleAttribute("data-open", opening);
  });

  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    close();
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      close();
      toggle.focus();
    }
  });

  document.addEventListener("focusin", (event) => {
    if (!header.contains(event.target)) close();
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) close();
  });

  const updateHeader = () =>
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}
