const nav = document.querySelector(".primary-nav");
const navGroups = [
  ["교회소개", [["교회소개", "./index.html#about"], ["담임목사 소개", "./pastor.html"], ["오시는길", "./index.html#directions"]]],
  ["예배와 말씀", [["예배안내", "./index.html#worship"], ["주보보기", "./bulletin.html"], ["사영리", "./four-laws.html"]]],
  ["교회 소식", [["교회 소식", "./index.html#news"], ["갤러리", "./gallery.html"]]],
  ["참여", [["베타 의견 남기기", "./index.html#beta-feedback"]]]
];

function closeGroups(except) {
  nav?.querySelectorAll(".nav-group").forEach((group) => {
    if (group === except) return;
    group.querySelector("button").setAttribute("aria-expanded", "false");
    group.querySelector(".nav-submenu").hidden = true;
  });
}

if (nav) {
  nav.replaceChildren();
  navGroups.forEach(([label, links], index) => {
    const group = document.createElement("div");
    group.className = "nav-group";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-group-toggle";
    button.textContent = label;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", `nav-submenu-${index}`);
    const submenu = document.createElement("div");
    submenu.id = `nav-submenu-${index}`;
    submenu.className = "nav-submenu";
    submenu.hidden = true;
    links.forEach(([name, href]) => {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = name;
      submenu.append(link);
    });
    button.addEventListener("click", () => {
      const opening = submenu.hidden;
      closeGroups(group);
      submenu.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));
    });
    group.append(button, submenu);
    nav.append(group);
  });
  const account = document.createElement("div");
  account.className = "account-links";
  nav.append(account);
}

const menuButton = document.querySelector(".menu-toggle");
function closeMenu() {
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "메뉴 열기");
  nav?.classList.remove("is-open");
  closeGroups();
}
menuButton?.addEventListener("click", () => {
  if (menuButton.getAttribute("aria-expanded") === "true") return closeMenu();
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "메뉴 닫기");
  nav?.classList.add("is-open");
});
nav?.addEventListener("click", (event) => {
  if (event.target.closest("a, .account-logout")) closeMenu();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const expanded = nav?.querySelector('.nav-group-toggle[aria-expanded="true"]');
  if (expanded) {
    closeGroups();
    expanded.focus();
  } else if (menuButton?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});
