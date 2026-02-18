import { setOptions, importLibrary } from "@googlemaps/js-api-loader"; 
import './style.css'; 

setOptions({
  key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  v: "weekly",
  libraries: ["places", "maps", "marker", "routes"]
});

let map;
let infoWindow;
let userMarker; 
let cafeMarkers = []; 
let currentPlaces = []; 
let directionsService;
let directionsRenderer;
let userLocation = null;

// --- UI HELPERS ---
function toggleLoader(show) {
  const loader = document.getElementById("loading-overlay");
  if (show) loader.classList.remove("hidden");
  else loader.classList.add("hidden");
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  
  container.appendChild(toast);

  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// --- MAP LOGIC ---

async function initMap() {
  try {
    const { Map, InfoWindow } = await importLibrary("maps");
    const { DirectionsService, DirectionsRenderer } = await importLibrary("routes");

    const defaultLocation = { lat: 40.7128, lng: -74.0060 };

    map = new Map(document.getElementById("map"), {
      center: defaultLocation,
      zoom: 13,
      mapId: "DEMO_MAP_ID", 
      disableDefaultUI: false,
    });

    directionsService = new DirectionsService();
    directionsRenderer = new DirectionsRenderer({
      map: map,
      suppressMarkers: true, 
      polylineOptions: { strokeColor: "#fca311", strokeWeight: 5 }
    });

    infoWindow = new InfoWindow();

    setupListeners();
    
  } catch (error) {
    showToast("Failed to load Google Maps. Check API Key.", "error");
    console.error(error);
  }
}

function setupListeners() {
  document.getElementById("find-me-btn").addEventListener("click", findCafesNearUser);
  document.getElementById("rating-filter").addEventListener("change", applyFilter);
  
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("toggle-sidebar-btn");
  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    toggleBtn.textContent = sidebar.classList.contains("collapsed") ? "Show List" : "Hide List";
  });

  document.getElementById("dark-mode-toggle").addEventListener("change", (e) => {
    const darkModeStyle = [
      { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
      { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
      { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
    ];
    if (e.target.checked) {
      map.setOptions({ styles: darkModeStyle });
      document.body.classList.add("dark-mode");
    } else {
      map.setOptions({ styles: [] });
      document.body.classList.remove("dark-mode");
    }
  });

  const searchAreaBtn = document.getElementById("search-area-btn");
  map.addListener("dragend", () => searchAreaBtn.classList.remove("hidden"));
  searchAreaBtn.addEventListener("click", () => {
    const center = map.getCenter();
    searchNearbyCafes({ lat: center.lat(), lng: center.lng() });
    searchAreaBtn.classList.add("hidden");
  });
}

function findCafesNearUser() {
  toggleLoader(true); // SHOW LOADER

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        map.setCenter(userLocation);
        map.setZoom(14);
        addUserMarker(userLocation);
        searchNearbyCafes(userLocation);
      },
      (error) => {
        toggleLoader(false); // HIDE LOADER
        showToast("Location access denied or failed.", "error");
      }
    );
  } else {
    toggleLoader(false);
    showToast("Geolocation not supported by this browser.", "error");
  }
}

async function addUserMarker(location) {
  const { AdvancedMarkerElement, PinElement } = await importLibrary("marker");
  const pin = new PinElement({ background: "#4285F4", glyphColor: "white", borderColor: "#1a73e8" });
  
  if (userMarker) userMarker.map = null;
  userMarker = new AdvancedMarkerElement({ map, position: location, content: pin.element, title: "You" });
}

async function searchNearbyCafes(location) {
  // If we aren't already loading (from find-me), show loader now
  const loader = document.getElementById("loading-overlay");
  if (loader.classList.contains("hidden")) toggleLoader(true);

  const { Place, SearchNearbyRankPreference } = await importLibrary("places");

  const request = {
    fields: ['displayName', 'location', 'formattedAddress', 'rating', 'userRatingCount', 'photos'],
    locationRestriction: { center: location, radius: 2000 },
    includedPrimaryTypes: ['cafe', 'coffee_shop', 'bakery'], 
    maxResultCount: 20,
    rankPreference: SearchNearbyRankPreference.POPULARITY,
  };

  try {
    const { places } = await Place.searchNearby(request);
    currentPlaces = places;
    renderResults(places);
    
    toggleLoader(false); // SUCCESS - HIDE LOADER
    showToast(`Found ${places.length} great spots nearby!`, "success");

  } catch (error) {
    toggleLoader(false); // ERROR - HIDE LOADER
    console.error("Search Error:", error);
    showToast("No cafes found in this area.", "info");
  }
}

async function renderResults(places) {
  const { AdvancedMarkerElement } = await importLibrary("marker");
  const sidebar = document.getElementById("sidebar");
  
  cafeMarkers.forEach(m => m.map = null);
  cafeMarkers = [];
  sidebar.innerHTML = ""; 

  if (!places || places.length === 0) {
    sidebar.innerHTML = "<p class='placeholder-text'>No cafes found here.</p>";
    return;
  }

  places.forEach((place) => {
    const marker = new AdvancedMarkerElement({
      map,
      position: place.location,
      title: place.displayName,
    });

    const card = document.createElement("div");
    card.className = "cafe-card";
    
    const photoUrl = place.photos && place.photos.length > 0 
      ? place.photos[0].getURI({ maxWidth: 400 }) 
      : "https://via.placeholder.com/400x200?text=No+Image";

    card.innerHTML = `
      <img src="${photoUrl}" class="cafe-image" alt="${place.displayName}">
      <div class="cafe-info">
        <h3>${place.displayName}</h3>
        <p class="rating">${place.rating || "N/A"} ⭐ (${place.userRatingCount || 0})</p>
        <p>${place.formattedAddress}</p>
        <button class="dir-btn" style="margin-top:5px; font-size:0.8em;">🚗 Get Directions</button>
      </div>
    `;

    card.querySelector(".dir-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      getDirections(place.location);
    });

    card.addEventListener("click", () => {
      map.setCenter(place.location);
      map.setZoom(16);
      triggerInfoWindow(marker, place);
    });

    marker.addListener("click", () => triggerInfoWindow(marker, place));

    sidebar.appendChild(card);
    cafeMarkers.push(marker);
  });
}

function triggerInfoWindow(marker, place) {
  const content = document.createElement("div");
  content.innerHTML = `
    <div style="padding: 5px; color: #333;">
      <h3 style="margin:0;">${place.displayName}</h3>
      <p>${place.rating} ⭐</p>
      <button id="iw-dir-btn" style="cursor:pointer; background:#4285F4; color:white; border:none; padding:5px 10px; border-radius:4px;">
        🚗 Get Directions
      </button>
    </div>
  `;
  
  // We need to wait for the InfoWindow to actually attach to the DOM to add the listener
  // A simple hack is to set a timeout, or better, just use onclick in the HTML string carefully
  // For safety in vanilla JS with InfoWindow, we can attach the click after opening:
  infoWindow.setContent(content);
  infoWindow.open(map, marker);

  // Attach listener after it renders
  setTimeout(() => {
    const btn = document.getElementById("iw-dir-btn");
    if (btn) btn.onclick = () => getDirections(place.location);
  }, 100);
}

function getDirections(destination) {
  if (!userLocation) {
    showToast("Please click 'Find Cafes' first!", "error");
    return;
  }
  
  toggleLoader(true);

  const request = {
    origin: userLocation,
    destination: destination,
    travelMode: google.maps.TravelMode.DRIVING
  };

  directionsService.route(request, (result, status) => {
    toggleLoader(false);
    if (status === 'OK') {
      directionsRenderer.setDirections(result);
      infoWindow.close();
      showToast("Route calculated!", "success");
    } else {
      showToast("Could not get directions.", "error");
    }
  });
}

function applyFilter() {
  const minRating = parseFloat(document.getElementById("rating-filter").value);
  if (!currentPlaces.length) return;
  const filtered = currentPlaces.filter(place => (place.rating || 0) >= minRating);
  renderResults(filtered);
  showToast(`Showing ${filtered.length} results`, "info");
}

initMap();

