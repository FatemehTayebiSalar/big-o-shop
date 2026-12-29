export function closeMobileMenu() {
  const menu = document.getElementById("hamburger-menu")
  if (menu instanceof HTMLInputElement) menu.checked = false
}
