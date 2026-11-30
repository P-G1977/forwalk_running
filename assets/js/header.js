export async function loadHeader() {
  const headerContainer = document.getElementById("header-container");

  if (!headerContainer) {
    return;
  }

  try {
    const response = await fetch("components/header.html");

    if (!response.ok) {
      throw new Error(`Unable to load header: ${response.status}`);
    }

    headerContainer.innerHTML = await response.text();
  } catch (error) {
    console.error("Header loading failed:", error);
  }
}