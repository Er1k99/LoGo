function unmodifiedClick(event) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

const dialog = document.querySelector("#figure-dialog");
const expanded = document.querySelector("#expanded-figure");
const original = document.querySelector("#original");
const viewport = dialog.querySelector(".dialog-image");
const zoom = document.querySelector("#zoom-figure");
function setZoom(enabled) {
  viewport.classList.toggle("zoomed", enabled);
  zoom.setAttribute("aria-pressed", String(enabled));
  zoom.textContent = enabled ? "Zoom out" : "Zoom in";
  viewport.scrollTo(0, 0);
}
zoom.addEventListener("click", () => setZoom(zoom.getAttribute("aria-pressed") === "false"));
for (const link of document.querySelectorAll("[data-figure]")) {
  link.addEventListener("click", (event) => {
    if (!unmodifiedClick(event) || !dialog.showModal) return;
    event.preventDefault();
    const name = link.dataset.figure;
    expanded.src = link.href;
    expanded.alt = link.querySelector("img")?.alt || name;
    document.querySelector("#dialog-title").textContent = name;
    original.href = link.href;
    setZoom(false);
    dialog.showModal();
  });
}
document.querySelector("#close-figure").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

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
