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
    await loadAdminEvents();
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

async function loadAdminEvents() {
  const tableBody = document.getElementById("admin-events-body");
  const eventsMessage = document.getElementById("admin-events-message");

  try {
    eventsMessage.textContent = "Loading events...";

    const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Events request failed: ${response.status}`);
    }

    const events = await response.json();

    tableBody.replaceChildren();

    if (events.length === 0) {
      eventsMessage.textContent = "No events found.";
      return;
    }

    events.forEach((event) => {
      const row = document.createElement("tr");

      const formattedDate = new Date(event.event_date).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Europe/London",
      });

      const values = [
        event.event_name,
        formattedDate,
        event.location,
        `${event.total_bookings} / ${event.max_participants}`,
        event.available_places,
        event.event_status,
      ];

      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      tableBody.appendChild(row);
    });

    eventsMessage.textContent = "";
  } catch (error) {
    console.error("Admin events error:", error);
    eventsMessage.textContent = "Unable to load events.";
  }
}

loadAdminDashboard();
