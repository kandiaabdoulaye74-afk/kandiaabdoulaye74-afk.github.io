const ADMIN_PASSWORD = "Admin123";

const loginCard = document.querySelector("#login-card");
const adminCard = document.querySelector("#admin-card");
const passwordInput = document.querySelector("#password");
const loginNotice = document.querySelector("#login-notice");
const form = document.querySelector("#portfolio-form");
const saveNotice = document.querySelector("#save-notice");

const defaults = {
  name: "Kandia Abdoulaye",
  description: "Je transforme des idees en experiences numeriques claires, utiles et memorables.",
  github: "https://github.com/kandiaabdoulaye74-afk",
  projectOneCategory: "Site vitrine",
  projectOneTitle: "Projet Creatif",
  projectTwoCategory: "Application mobile",
  projectTwoTitle: "Experience Numerique"
};

let data = { ...defaults };

async function loadData() {
  const stored = localStorage.getItem("portfolioAdminData");
  if (stored) {
    try {
      data = { ...defaults, ...JSON.parse(stored) };
      return;
    } catch (_) {}
  }

  try {
    const response = await fetch("portfolio-data.json");
    if (response.ok) data = { ...defaults, ...await response.json() };
  } catch (_) {}
}

function fillForm() {
  Object.keys(data).forEach((key) => {
    const field = form.elements[key];
    if (field) field.value = data[key];
  });
}

function openAdmin() {
  loginCard.style.display = "none";
  adminCard.style.display = "block";
  fillForm();
}

if (sessionStorage.getItem("portfolioAdminSession") === "active") openAdmin();

document.querySelector("#login-button").addEventListener("click", () => {
  if (passwordInput.value === ADMIN_PASSWORD) {
    sessionStorage.setItem("portfolioAdminSession", "active");
    loginNotice.textContent = "";
    openAdmin();
  } else {
    loginNotice.textContent = "Mot de passe incorrect.";
  }
});

passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") document.querySelector("#login-button").click();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  data = Object.fromEntries(formData.entries());
  localStorage.setItem("portfolioAdminData", JSON.stringify(data));
  saveNotice.textContent = "Modifications enregistrées dans ce navigateur.";
});

document.querySelector("#download-button").addEventListener("click", () => {
  const formData = new FormData(form);
  const exportData = Object.fromEntries(formData.entries());
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "portfolio-data.json";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#logout-button").addEventListener("click", () => {
  sessionStorage.removeItem("portfolioAdminSession");
  adminCard.style.display = "none";
  loginCard.style.display = "block";
  passwordInput.value = "";
});

loadData();
