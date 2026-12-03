const navigation = document.querySelector(".navigation");
const menu = document.querySelector("#page-sections");
const menuButton = document.querySelector(".section-toggle");
const compactHeader = window.matchMedia("(max-width: 39rem)");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menu.hidden = compactHeader.matches && !open;
}
function fitNavigation() {
  menuButton.hidden = !compactHeader.matches;
  setMenu(false);
}
fitNavigation();
compactHeader.addEventListener("change", fitNavigation);
menuButton.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (compactHeader.matches && !navigation.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && compactHeader.matches && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

const sections = [...menu.querySelectorAll("a")].reverse().map(link => ({
  link, section: document.querySelector(link.hash)
}));
let activeLink;
let scrollFrame;
function markSection() {
  scrollFrame = undefined;
  const edge = navigation.getBoundingClientRect().bottom + 24;
  const current = sections.find(({ section }) => section.getBoundingClientRect().top <= edge)?.link;
  if (current === activeLink) return;
  activeLink?.removeAttribute("aria-current");
  current?.setAttribute("aria-current", "location");
  activeLink = current;
}
function scheduleMarker() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(markSection);
}
markSection();
window.addEventListener("scroll", scheduleMarker, { passive: true });
window.addEventListener("resize", scheduleMarker);
