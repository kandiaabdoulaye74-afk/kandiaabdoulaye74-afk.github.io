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

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#year").textContent = new Date().getFullYear();

function safeHref(value) {
  return value ? value : "#";
}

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

  document.querySelectorAll("[data-edit-link]").forEach((element) => {
    const key = element.dataset.editLink;
    const value = data[key];
    const cvFile = key === "cvUrl" ? data.cvData : "";

    if (!value && !cvFile) {
      element.removeAttribute("href");
      element.setAttribute("aria-disabled", "true");
      return;
    }

    if (key === "email") element.href = `mailto:${value}`;
    else if (key === "phone") element.href = `tel:${value.replace(/\s/g, "")}`;
    else if (cvFile) {
      element.href = cvFile;
      element.download = "CV.pdf";
    }
    else element.href = safeHref(value);
  });

  const photo = document.querySelector('[data-edit-src="photo"]');
  if (photo && data.photo) {
    photo.src = data.photo;
    photo.hidden = false;
    const monogram = photo.parentElement.querySelector(".portrait-monogram");
    if (monogram) monogram.hidden = true;
  }

  if (data.name) {
    document.title = `${data.name} | Portfolio`;
  }

  const skillGrid = document.querySelector("#skill-grid");
  skillGrid.replaceChildren();
  (Array.isArray(data.skills) ? data.skills : []).forEach((skill, index) => {
    const article = document.createElement("article");
    article.className = "skill-card reveal is-visible";
    article.innerHTML = `
      <span class="skill-number">${String(index + 1).padStart(2, "0")}</span>
      <div class="skill-icon" aria-hidden="true">${String(index + 1).padStart(2, "0")}</div>
      <h3></h3>
    `;
    article.querySelector("h3").textContent = typeof skill === "string" ? skill : skill.name;
    skillGrid.appendChild(article);
  });

  const projectGrid = document.querySelector("#project-grid");
  projectGrid.replaceChildren();
  (Array.isArray(data.projects) ? data.projects : []).forEach((project) => {
    const article = document.createElement("article");
    article.className = "project-card reveal is-visible";

    const preview = document.createElement("div");
    preview.className = "project-preview";
    preview.style.background = project.accent || "#dfe8ef";

    const previewInner = document.createElement("div");
    previewInner.className = "project-preview-inner";
    const accent = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = project.title || "Projet";
    const description = document.createElement("p");
    description.textContent = project.description || "";
    previewInner.append(accent, title, description);
    preview.appendChild(previewInner);

    const info = document.createElement("div");
    info.className = "project-info";
    const text = document.createElement("div");
    const category = document.createElement("p");
    category.textContent = project.category || "Projet";
    const heading = document.createElement("h3");
    heading.textContent = project.title || "Projet";
    text.append(category, heading);

    const link = document.createElement("a");
    link.href = project.link || "#";
    link.setAttribute("aria-label", `Voir ${project.title || "le projet"}`);
    link.textContent = "↗";
    if (project.link) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    info.append(text, link);

    article.append(preview, info);
    projectGrid.appendChild(article);
  });
}

applyPortfolioData();
