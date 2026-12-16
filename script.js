const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#year").textContent = new Date().getFullYear();

async function applyPortfolioData() {
  let data = null;

  try {
    const stored = localStorage.getItem("portfolioAdminData");
    if (stored) data = JSON.parse(stored);
  } catch (_) {}

  if (!data) {
    try {
      const response = await fetch("portfolio-data.json");
      if (response.ok) data = await response.json();
    } catch (_) {}
  }

  if (!data) return;

  document.querySelectorAll("[data-edit]").forEach((element) => {
    const key = element.dataset.edit;
    if (data[key]) element.textContent = data[key];
  });

  const githubLink = document.querySelector('[data-edit-link="github"]');
  if (githubLink && data.github) githubLink.href = data.github;
}

applyPortfolioData();
