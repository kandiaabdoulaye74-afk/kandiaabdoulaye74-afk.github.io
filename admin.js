const ADMIN_PASSWORD = "Admin123";

const defaults = {
  name: "Kandia Abdoulaye",
  initials: "KA",
  role: "Développeur & créateur numérique",
  availability: "Disponible pour travailler",
  description: "Je transforme des idées en expériences numériques claires, utiles et mémorables.",
  about: "Développeur et créateur de solutions numériques, j’aime donner forme aux idées et construire des projets accessibles, performants et adaptés aux besoins réels.",
  location: "À compléter",
  experience: "2+",
  email: "",
  phone: "",
  github: "https://github.com/kandiaabdoulaye74-afk",
  linkedin: "",
  cvUrl: "",
  photo: "",
  skills: ["Développement web", "Design UI", "Gestion de projet"],
  projects: [
    { title: "Projet créatif", category: "Site vitrine", description: "Présentez ici le rôle, les technologies et le résultat obtenu.", link: "", accent: "#dfe8ef" },
    { title: "Expérience numérique", category: "Application", description: "Présentez ici votre meilleure réalisation avec des liens vers la démo.", link: "", accent: "#e9ded7" }
  ]
};

let data = structuredClone(defaults);
let cvData = "";
const loginCard = document.querySelector("#login-card");
const adminCard = document.querySelector("#admin-card");
const passwordInput = document.querySelector("#password");
const loginNotice = document.querySelector("#login-notice");
const form = document.querySelector("#portfolio-form");
const saveNotice = document.querySelector("#save-notice");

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
  cvData = data.cvData || "";
  document.querySelector("#cv-status").textContent = cvData
    ? "Un CV PDF est importé et sera inclus dans le fichier JSON téléchargé."
    : "Choisissez un CV PDF (2 Mo maximum), ou collez un lien ci-dessous.";
  Object.keys(defaults).forEach((key) => {
    const field = form.elements[key];
    if (!field) return;
    if (key === "skills") field.value = (data.skills || []).join(", ");
    else if (key === "projects") field.value = JSON.stringify(data.projects || [], null, 2);
    else field.value = data[key] ?? "";
  });
}

function openAdmin() {
  loginCard.style.display = "none";
  adminCard.style.display = "block";
  fillForm();
}

function getFormData() {
  const formData = new FormData(form);
  const result = Object.fromEntries(formData.entries());
  result.skills = result.skills.split(",").map((item) => item.trim()).filter(Boolean);
  result.cvData = cvData;
  try {
    result.projects = JSON.parse(result.projects);
  } catch (_) {
    throw new Error("Le JSON des projets est invalide.");
  }
  return result;
}

document.querySelector("#login-button").addEventListener("click", () => {
  if (passwordInput.value === ADMIN_PASSWORD) {
    sessionStorage.setItem("portfolioAdminSession", "active");
    loginNotice.textContent = "";
    openAdmin();
  } else {
    loginNotice.textContent = "Mot de passe incorrect.";
  }
});

document.querySelector("#cvFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    event.target.value = "";
    saveNotice.style.color = "#b04a3d";
    saveNotice.textContent = "Le CV doit faire 2 Mo maximum.";
    return;
  }

  const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (file.type !== "application/pdf" || new TextDecoder().decode(signature) !== "%PDF-") {
    event.target.value = "";
    saveNotice.style.color = "#b04a3d";
    saveNotice.textContent = "Veuillez sélectionner un fichier PDF valide.";
    return;
  }

  cvData = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(new Error("Impossible de lire le fichier PDF.")));
    reader.readAsDataURL(file);
  }).catch((error) => {
    saveNotice.style.color = "#b04a3d";
    saveNotice.textContent = error.message;
    return "";
  });
  document.querySelector("#cv-status").textContent = cvData
    ? `${file.name} est prêt et sera inclus dans le fichier JSON téléchargé.`
    : "Choisissez un CV PDF (2 Mo maximum), ou collez un lien ci-dessous.";
});

document.querySelector("#remove-cv-button").addEventListener("click", () => {
  cvData = "";
  document.querySelector("#cvFile").value = "";
  document.querySelector("#cv-status").textContent = "CV importé retiré. Le lien saisi ci-dessous pourra être utilisé.";
});

passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") document.querySelector("#login-button").click();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    data = getFormData();
    localStorage.setItem("portfolioAdminData", JSON.stringify(data));
    saveNotice.style.color = "#43805a";
    saveNotice.textContent = "Modifications enregistrées dans ce navigateur.";
  } catch (error) {
    saveNotice.style.color = "#b04a3d";
    saveNotice.textContent = error.message;
  }
});

document.querySelector("#download-button").addEventListener("click", () => {
  try {
    const exportData = getFormData();
    const blob = new Blob([JSON.stringify(exportData, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "portfolio-data.json";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    saveNotice.style.color = "#b04a3d";
    saveNotice.textContent = error.message;
  }
});

document.querySelector("#reset-button").addEventListener("click", () => {
  if (!confirm("Réinitialiser toutes les informations locales ?")) return;
  localStorage.removeItem("portfolioAdminData");
  data = structuredClone(defaults);
  fillForm();
  saveNotice.textContent = "Les valeurs locales ont été réinitialisées.";
});

document.querySelector("#logout-button").addEventListener("click", () => {
  sessionStorage.removeItem("portfolioAdminSession");
  adminCard.style.display = "none";
  loginCard.style.display = "block";
  passwordInput.value = "";
});

async function init() {
  await loadData();
  if (sessionStorage.getItem("portfolioAdminSession") === "active") openAdmin();
}

init();
