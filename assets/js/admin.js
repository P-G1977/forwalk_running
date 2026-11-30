import { API_BASE_URL } from "./config.js";
import { getCurrentMember } from "./auth-api.js";

const adminDashboard = document.getElementById("admin-dashboard");
const adminMessage = document.getElementById("admin-message");
const adminName = document.getElementById("admin-name");

async function loadAdminDashboard() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/check`, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("login.html");
      return;
    }

    if (response.status === 403) {
      adminMessage.textContent = "Administrator access required.";
      return;
    }

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const result = await response.json();

    console.log("Administrator access verified:", result);

    const member = await getCurrentMember();

    if (!member) {
      window.location.replace("login.html");
      return;
    }

    adminName.textContent = member.full_name;

    adminDashboard.hidden = false;
    adminMessage.hidden = true;
    await loadAdminStatistics();
  } catch (error) {
    console.error("Administrator dashboard error:", error);
    adminMessage.textContent = "Unable to load administrator dashboard.";
  }
}

async function loadAdminStatistics() {
  const statisticsMessage = document.getElementById("statistics-message");

  try {
    statisticsMessage.textContent = "Loading statistics...";

    const response = await fetch(`${API_BASE_URL}/api/admin/statistics`, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Statistics request failed: ${response.status}`);
    }

    const statistics = await response.json();

    document.getElementById("stat-total-members").textContent =
      statistics.total_members;

    document.getElementById("stat-upcoming-events").textContent =
      statistics.upcoming_events;

    document.getElementById("stat-total-bookings").textContent =
      statistics.total_bookings;

    document.getElementById("stat-available-places").textContent =
      statistics.available_places;

    statisticsMessage.textContent = "";
  } catch (error) {
    console.error("Statistics error:", error);
    statisticsMessage.textContent = "Unable to load statistics.";
  }
}

loadAdminDashboard();
