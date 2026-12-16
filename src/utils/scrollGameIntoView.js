// Прокручивает страницу так, чтобы игра целиком была видна под липкой шапкой
export function scrollGameIntoView(element) {
  if (!element) return;

  const header = document.querySelector(".header");
  const headerHeight =
    header && getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
  const { top, bottom } = element.getBoundingClientRect();

  if (top < headerHeight || bottom > window.innerHeight) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: window.scrollY + top - headerHeight - 12,
      behavior: calm ? "auto" : "smooth",
    });
  }
}
