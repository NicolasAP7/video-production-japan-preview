const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-navigation]");
const navigationLinks = navigation?.querySelectorAll("a") ?? [];
const currentYear = document.querySelector("[data-current-year]");

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

const closeMenu = () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
  navigation?.classList.remove("is-open");
  header?.classList.remove("is-menu-open");
  document.body.classList.remove("menu-open");
};

const toggleMenu = () => {
  const willOpen = menuToggle?.getAttribute("aria-expanded") !== "true";

  menuToggle?.setAttribute("aria-expanded", String(willOpen));
  menuToggle?.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
  navigation?.classList.toggle("is-open", willOpen);
  header?.classList.toggle("is-menu-open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
menuToggle?.addEventListener("click", toggleMenu);
navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    menuToggle?.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    closeMenu();
  }
});

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}
