
// ======================================
// GIRLS EMERGENCY & SAFETY
// ======================================

const $ = (selector) => document.querySelector(selector);

// --------------------------------------
// SOS EMERGENCY
// --------------------------------------

const sosButton = $("#sos-button");
const sosActions = $("#sos-actions");

sosButton.addEventListener("click", () => {
  sosActions.classList.toggle("hidden");

  sosButton.textContent = sosActions.classList.contains("hidden")
    ? "SOS — GET HELP"
    : "EMERGENCY OPTIONS OPEN";
});

$("#sos-location").addEventListener("click", getLocation);

// --------------------------------------
// SIREN
// --------------------------------------

const siren = $("#siren-audio");

$("#start-siren").addEventListener("click", async () => {
  try {
    await siren.play();
    $("#siren-status").textContent = "Siren is playing. Press Stop to turn it off.";
  } catch (error) {
    $("#siren-status").textContent =
      "Could not play siren. Check that the audio file is in the audio folder.";
  }
});

$("#stop-siren").addEventListener("click", () => {
  siren.pause();
  siren.currentTime = 0;
  $("#siren-status").textContent = "Siren is off.";
});

// --------------------------------------
// LOCATION SHARING
// --------------------------------------

let currentLocation = null;

function getLocation() {
  const status = $("#location-status");

  if (!navigator.geolocation) {
    status.textContent = "Location is not supported by this browser.";
    $("#nearby-status").textContent = status.textContent;
    return;
  }

  status.textContent = "Getting your location...";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };

      const mapURL =
        `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;

      $("#map-link").href = mapURL;
      $("#location-actions").classList.remove("hidden");

      status.textContent = "Your location was found. Share it only with someone you trust.";
      loadServices();
    },
    (error) => {
      status.textContent =
        "Unable to access location. Please allow location permission and try again.";
    },
    { enableHighAccuracy: true, timeout: 12000 }
  );
}

$("#get-location").addEventListener("click", getLocation);

$("#copy-location").addEventListener("click", async () => {
  if (!currentLocation) return;

  const url =
    `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;

  try {
    await navigator.clipboard.writeText(url);
    $("#location-status").textContent = "Location link copied.";
  } catch (error) {
    $("#location-status").textContent = "Could not copy. Open the map link instead.";
  }
});

$("#share-location").addEventListener("click", async () => {
  if (!currentLocation) return;

  const url =
    `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "My current location",
        text: "Here is my current location.",
        url
      });
    } catch (error) {
      // User may cancel the share window.
    }
  } else {
    $("#location-status").textContent =
      "Sharing is not supported. Copy the location link instead.";
  }
});

// --------------------------------------
// SERVICE DIRECTORY
// --------------------------------------

let services = [];
let distances = {};

const serviceList = $("#service-list");

async function loadServices() {
  try {
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("Could not load data.");
    }

    const data = await response.json();
    services = data.services || [];

    renderServices();
  } catch (error) {
    serviceList.innerHTML =
      "<p>Service information could not be loaded. Please check data.json and run the website using Live Server.</p>";
  }
}

// Calculate distance between two GPS points.
function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = (degree) => degree * Math.PI / 180;
  const earthRadius = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderServices() {
  const search = $("#service-search").value.toLowerCase();
  const category = $("#service-category").value;
  const sort = $("#service-sort").value;

  let filtered = services.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(search) ||
      service.area.toLowerCase().includes(search);

    const matchesCategory =
      category === "all" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "nearest" && currentLocation) {
    filtered.sort((a, b) =>
      (distances[a.id] ?? Infinity) - (distances[b.id] ?? Infinity)
    );
  } else if (sort === "farthest" && currentLocation) {
    filtered.sort((a, b) =>
      (distances[b.id] ?? -Infinity) - (distances[a.id] ?? -Infinity)
    );
  } else {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  $("#service-summary").textContent =
    `${filtered.length} of ${services.length} listed services shown.`;

  serviceList.innerHTML = "";

  if (filtered.length === 0) {
    serviceList.innerHTML = "<p>No matching services found.</p>";
    return;
  }

  filtered.forEach((service) => {
    const card = document.createElement("article");
    card.className = "service-card";

    const distance = distances[service.id] !== undefined
      ? `<p>Approx. ${distances[service.id].toFixed(1)} km away</p>`
      : "";

    card.innerHTML = `
      <h3>${escapeHTML(service.name)}</h3>
      <p><strong>${escapeHTML(service.category)}</strong></p>
      <p>${escapeHTML(service.area)}</p>
      <p>${escapeHTML(service.address)}</p>
      ${distance}
      ${service.phone ? `<a href="tel:${escapeHTML(service.phone)}">Call ${escapeHTML(service.phone)}</a>` : ""}
    `;

    serviceList.appendChild(card);
  });
}

function findNearbyServices() {
  if (!currentLocation) {
    $("#nearby-status").textContent =
      "First allow location access using the Share my location section.";
    getLocation();
    return;
  }

  distances = {};

  services.forEach((service) => {
    if (Number.isFinite(service.lat) && Number.isFinite(service.lng)) {
      distances[service.id] = calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        service.lat,
        service.lng
      );
    }
  });

  $("#nearby-status").textContent =
    "Distances are approximate straight-line distances, not travel times.";

  $("#service-sort").value = "nearest";
  renderServices();
}

$("#find-nearby").addEventListener("click", findNearbyServices);

$("#service-search").addEventListener("input", renderServices);
$("#service-category").addEventListener("change", renderServices);
$("#service-sort").addEventListener("change", renderServices);

// --------------------------------------
// EXPERIENCE / SAFETY REPORTS
// --------------------------------------

const reportForm = $("#report-form");
const reportList = $("#report-list");

let reports = JSON.parse(localStorage.getItem("safetyReports")) || [];

function saveReports() {
  localStorage.setItem("safetyReports", JSON.stringify(reports));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function renderReports() {
  const search = $("#report-search").value.toLowerCase();
  const filter = $("#report-filter").value;

  const filtered = reports.filter((report) => {
    const matchesArea = report.area.toLowerCase().includes(search);
    const matchesCategory =
      filter === "all" || report.category === filter;

    return matchesArea && matchesCategory;
  });

  // Count reports by area using reduce.
  const areaCounts = reports.reduce((counts, report) => {
    const area = report.area.toLowerCase();
    counts[area] = (counts[area] || 0) + 1;
    return counts;
  }, {});

  $("#report-summary").textContent =
    `${reports.length} total report(s) · ${Object.keys(areaCounts).length} area(s) reported`;

  reportList.innerHTML = "";

  if (filtered.length === 0) {
    reportList.innerHTML = "<p>No matching reports found.</p>";
    return;
  }

  filtered.forEach((report) => {
    const card = document.createElement("article");
    card.className = "report-card";

    const count = areaCounts[report.area.toLowerCase()];

    card.innerHTML = `
      <h3>${escapeHTML(report.area)}</h3>
      <p><strong>Concern:</strong> ${escapeHTML(report.category)}</p>
      <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>
      <p><strong>Time:</strong> ${escapeHTML(report.time || "Not provided")}</p>
      <p>${escapeHTML(report.description)}</p>
      <p>${count} report(s) submitted for this area.</p>
      <span class="unverified">Community report · Unverified</span>
    `;

    reportList.appendChild(card);
  });
}

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!reportForm.checkValidity()) {
    reportForm.reportValidity();
    return;
  }

  const newReport = {
    id: Date.now(),
    area: $("#area").value.trim(),
    category: $("#category").value,
    date: $("#report-date").value,
    time: $("#report-time").value,
    description: $("#description").value.trim(),
    anonymous: $("#anonymous").checked
  };

  if (newReport.area.length < 2 || newReport.description.length < 10) {
    $("#form-message").textContent =
      "Please enter a valid area and a description of at least 10 characters.";
    return;
  }

  reports.unshift(newReport);
  saveReports();
  renderReports();

  reportForm.reset();
  $("#anonymous").checked = true;

  $("#form-message").textContent =
    "Your report has been saved on this device. Thank you for sharing your experience.";
});

$("#report-search").addEventListener("input", renderReports);
$("#report-filter").addEventListener("change", renderReports);

// --------------------------------------
// TRUSTED CONTACTS
// --------------------------------------

let contacts = JSON.parse(localStorage.getItem("trustedContacts")) || [];

function renderContacts() {
  const list = $("#contact-list");
  list.innerHTML = "";

  if (contacts.length === 0) {
    list.innerHTML = "<p>No trusted contacts saved yet.</p>";
    return;
  }

  contacts.forEach((contact, index) => {
    const card = document.createElement("article");
    card.className = "contact-card";

    card.innerHTML = `
      <strong>${escapeHTML(contact.name)}</strong>
      <span>${escapeHTML(contact.phone)}</span>
      <a href="tel:${encodeURIComponent(contact.phone)}">Call contact</a>
      <button class="secondary-button remove-contact" data-index="${index}">
        Remove
      </button>
    `;

    list.appendChild(card);
  });
}

$("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = $("#contact-name").value.trim();
  const phone = $("#contact-phone").value.trim();

  if (!name || !/^[+0-9()\-\s]{7,20}$/.test(phone)) {
    $("#contact-message").textContent =
      "Enter a name and a valid phone number.";
    return;
  }

  contacts.push({ name, phone });
  localStorage.setItem("trustedContacts", JSON.stringify(contacts));

  $("#contact-form").reset();
  $("#contact-message").textContent = "Trusted contact saved on this device.";
  renderContacts();
});

// One event listener handles all remove-contact buttons.
$("#contact-list").addEventListener("click", (event) => {
  if (event.target.classList.contains("remove-contact")) {
    const index = Number(event.target.dataset.index);
    contacts.splice(index, 1);

    localStorage.setItem("trustedContacts", JSON.stringify(contacts));
    renderContacts();
  }
});

// --------------------------------------
// INITIAL DISPLAY
// --------------------------------------

renderReports();
renderContacts();
loadServices();
