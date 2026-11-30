import { getCurrentMember } from "./auth-api.js";
import { loadHeader } from "./header.js";

async function updateNavigation() {
  const signupLink = document.getElementById("nav-signup");
  const loginLink = document.getElementById("nav-login");
  const accountLink = document.getElementById("nav-account");
  const adminLink = document.getElementById("nav-admin");

  if (!signupLink || !loginLink || !accountLink || !adminLink) {
  return;
}

  try {
    const member = await getCurrentMember();
    const isLoggedIn = member !== null;
    const isAdmin = isLoggedIn && member.role === "admin";

    signupLink.hidden = isLoggedIn;
    loginLink.hidden = isLoggedIn;
    accountLink.hidden = !isLoggedIn;
    adminLink.hidden = !isAdmin;
  } catch (error) {
    console.error("Unable to update navigation:", error);
  }
}

function highlightActivePage() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  const navLinks = document.querySelectorAll("#menu a");

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === currentPage;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

async function initialiseNavigation() {
  await loadHeader();

  highlightActivePage();

  await updateNavigation();
}

initialiseNavigation();