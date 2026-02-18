# ☕ Cafe Finder Pro

**Cafe Finder Pro** is a modern, geolocation-based web application that helps users discover coffee shops, bakeries, and cafes in their vicinity. Built with **Vanilla JavaScript (ES6+)** and **Vite**, it leverages the full power of the **Google Maps JavaScript API**, including the new **Places API** and **Directions Service**.

The application features a responsive split-view interface, real-time routing, and a custom Dark Mode implementation.

---

## 🚀 Features

* **📍 Geolocation & Search:** Automatically detects user location and fetches nearby cafes within a 2km radius using the **Google Places API (New)**.
* **🔄 Interactive "Search This Area":** A floating button appears when panning the map, allowing users to search specific neighborhoods dynamically.
* **🚗 In-App Routing:** Calculates and renders driving directions directly on the map using the **Directions API**.
* **🌙 Dark Mode:** A fully integrated dark theme that toggles both the UI colors (via CSS Variables) and the Google Map tiles (via JSON styling).
* **⚡ Modern UI/UX:**
* Collapsible Sidebar for mobile responsiveness.
* Glass-morphism loading states.
* Toast notifications for errors and success messages.
* **Advanced Markers:** Uses Google's new `AdvancedMarkerElement` for better performance and customization.



---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript (ES6 Modules)
* **Build Tool:** [Vite](https://vitejs.dev/)
* **APIs:** Google Cloud Platform
* Maps JavaScript API
* Places API (New)
* Directions API


* **Version Control:** Git

---

## 📂 Project Structure

```text
cafe-finder/
├── node_modules/       # Dependencies
├── public/             # Static assets
├── src/
│   ├── main.js         # Core logic (Map initialization, API calls, Event listeners)
│   └── style.css       # Global styles, Dark mode variables, Animations
├── .env                # Environment variables (API Key)
├── .gitignore          # Git ignore rules
├── index.html          # Main entry point
├── package.json        # Project configuration and scripts
└── vite.config.js      # Vite configuration

```

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/starJeet000/Cafe-Finder.git
cd cafe-finder

```

### 2. Install dependencies

```bash
npm install

```

### 3. Google Maps API Configuration

This project requires a valid Google Maps API Key with the following APIs enabled in your Google Cloud Console:

1. **Maps JavaScript API**
2. **Places API (New)**
3. **Directions API**

> **Note:** Ensure you have a billing account linked to your Google Cloud project (Google provides a $200 free monthly tier).

### 4. Set up Environment Variables

Create a `.env` file in the root directory:

```bash
touch .env

```

Add your API key to the file. **Important:** The variable must be prefixed with `VITE_`.

```env
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here

```

### 5. Run the development server

```bash
npm run dev

```

Open your browser and navigate to the local URL provided (usually `http://localhost:5173`).

---

## 📖 Usage Guide

1. **Grant Location Access:** Upon loading, allow the browser to access your location to find cafes near you.
2. **View Details:** Click on a map marker or a sidebar card to view details.
3. **Get Directions:** Click the "🚗 Get Directions" button on any card or info window to draw a route from your current location.
4. **Explore:** Drag the map to a different area and click **"🔄 Search this area"** to find spots in that location.
5. **Dark Mode:** Toggle the switch in the header to switch between Light and Dark themes.

---

## 🛡️ Security Note

The `.env` file is included in `.gitignore` to prevent your API key from being exposed on GitHub. When deploying to production (e.g., Vercel, Netlify, or GitHub Pages), ensure you add `VITE_GOOGLE_MAPS_API_KEY` to your deployment platform's Environment Variables settings.

---

## 🔮 Future Improvements

* Add "Travel Mode" selection (Walking vs. Driving).
* Implement "Open Now" filtering.
* Add a "Favorites" list using `localStorage`.
* Further more in Future.

---

## 📄 License

This project is open source and available under the [MIT License](https://www.google.com/search?q=LICENSE).