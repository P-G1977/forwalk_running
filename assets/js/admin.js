import { API_BASE_URL } from "./config.js";
import { getCurrentMember } from "./auth-api.js";

const adminDashboard = document.getElementById("admin-dashboard");
const adminMessage = document.getElementById("admin-message");
const adminName = document.getElementById("admin-name");
// Event creation elements
const showCreateEventButton = document.getElementById("show-create-event");
const createEventPanel = document.getElementById("create-event-panel");
const createEventForm = document.getElementById("create-event-form");
const cancelCreateEventButton = document.getElementById("cancel-create-event");
const createEventMessage = document.getElementById("create-event-message");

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

// Open the event creation form
function openCreateEventForm() {
  createEventPanel.hidden = false;
  showCreateEventButton.hidden = true;
  showCreateEventButton.setAttribute("aria-expanded", "true");

  createEventMessage.textContent = "";
  createEventMessage.classList.remove("success", "error");

  document.getElementById("event-name").focus();
}

// Close the event creation form
function closeCreateEventForm() {
  createEventPanel.hidden = true;
  showCreateEventButton.hidden = false;
  showCreateEventButton.setAttribute("aria-expanded", "false");

  createEventForm.reset();
  createEventMessage.textContent = "";
  createEventMessage.classList.remove("success", "error");

  showCreateEventButton.focus();
}

// Submit a new event to the backend
async function submitCreateEvent(event) {
  event.preventDefault();

  const submitButton = createEventForm.querySelector('button[type="submit"]');
  // Prevent duplicate submissions while a request is in progress
  if (submitButton.disabled) return;

  const formData = new FormData(createEventForm);

  createEventMessage.textContent = "";
  createEventMessage.classList.remove("success", "error");

  const eventDate = new Date(formData.get("event_date"));

  if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
    createEventMessage.textContent =
      "Please select a valid date and time in the future.";

    createEventMessage.classList.add("error");
    return;
  }

  const eventData = {
    event_name: formData.get("event_name").trim(),
    description: formData.get("description").trim(),
    event_date: eventDate.toISOString(),
    location: formData.get("location").trim(),
    max_participants: Number(formData.get("max_participants")),
  };

  try {
    submitButton.disabled = true;
    cancelCreateEventButton.disabled = true;
    submitButton.textContent = "Creating Event...";

    createEventMessage.textContent = "Creating your event...";

    const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    });

    if (response.status === 401) {
      window.location.replace("login.html");
      return;
    }

    if (response.status === 403) {
      throw new Error("Administrator access required.");
    }

    const result = await response.json();

    if (!response.ok) {
      let errorMessage = "Unable to create event.";

      if (typeof result.detail === "string") {
        errorMessage = result.detail;
      } else if (Array.isArray(result.detail)) {
        errorMessage = result.detail.map((error) => error.msg).join("; ");
      }

      throw new Error(errorMessage);
    }

    createEventForm.reset();

    await Promise.all([loadAdminStatistics(), loadAdminEvents()]);

    createEventMessage.textContent = result.message;
    createEventMessage.classList.add("success");
  } catch (error) {
    console.error("Event creation error:", error);

    createEventMessage.textContent = error.message;
    createEventMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
    cancelCreateEventButton.disabled = false;
    submitButton.textContent = "Create Event";
  }
}

// Event listeners
showCreateEventButton.addEventListener("click", openCreateEventForm);

cancelCreateEventButton.addEventListener("click", closeCreateEventForm);

createEventForm.addEventListener("submit", submitCreateEvent);

loadAdminDashboard();
