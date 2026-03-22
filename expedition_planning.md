# 🏔️ Mountaineering App — Expedition Planning Feature Roadmap

---

# 📌 1. PRODUCT ROADMAP

## 🚀 MVP (Phase 1 — Core Functionality)
Focus: Deliver a usable expedition planner WITHOUT AI

### Features
- Mountain selection + basic info
- Manual itinerary builder (day-by-day)
- Route selection (manual or predefined)
- Weather forecast integration
- Basic gear checklist (static templates)
- GPX import/export
- Offline map download
- Summit tracking (manual + GPS trigger)
- Permit reminders
- Emergency contact info storage

---

## ⚙️ Phase 2 (Enhanced Planning)
Focus: Smarter planning + better UX

### Features
- Dynamic gear checklist (based on route type)
- Elevation profile auto-generation
- Route library (crowdsourced or curated)
- Team planning + shared itineraries
- Weight calculator (gear + consumables)
- Historical weather data
- Waypoint management (camps, hazards)
- Check-in system (manual safety pings)

---

## 🧠 Phase 3 (Advanced / AI Layer — Future)
Focus: Decision support + automation

### Features
- Auto itinerary generation
- Risk scoring (weather + terrain)
- Weather window detection
- Personalized recommendations
- Summit success probability
- Fatigue modeling

---

# 🧱 2. KEY FEATURES (NO AI REQUIRED)

These should be prioritized early — high value, low complexity.

## 🗺️ Navigation & Mapping
- Mapbox / OpenTopoMap integration
- GPX upload + visualization
- Offline map caching

## 🌦️ Weather
- Current + forecast data
- Wind speed at elevation
- Temperature + precipitation

## 🎒 Gear
- Predefined gear templates:
  - Alpine climb
  - Glacier travel
  - Winter ascent
- Checklist with toggles

## 🏕️ Itinerary Builder
- Add/edit days
- Elevation gain tracking
- Camp markers

## 👥 Team
- Add members
- Assign roles
- Share plan (link/export PDF)

## 🧾 Logistics
- Permit reminders
- Notes section
- Cost tracking

## 🆘 Safety
- Emergency contacts
- Route export (GPX + PDF)
- Manual check-in logging

---

# 🌐 3. DATA SOURCES (FREE / LOW COST)

## 🗺️ Maps & Terrain
- Mapbox (free tier)
- OpenTopoMap (free)
- USGS (for US mountains)

## 📍 Elevation & Routes
- OpenStreetMap
- GPX community uploads (e.g., AllTrails exports)
- Peakbagger (limited free data)

## 🌦️ Weather APIs
- Open-Meteo (FREE, no API key required)
- NOAA API (US-specific, very detailed)
- Meteostat (historical weather)

## 🧊 Avalanche & Conditions
- NWAC (Northwest Avalanche Center) — for Mount Hood
- Avalanche.org API/data feeds

## 🏔️ Mountain Data
- Wikipedia (basic info)
- Peakbagger API (limited)
- Manual curated database (recommended long-term)

## 🧾 Permits & Regulations
- Recreation.gov (manual integration or scrape references)
- National Forest Service sites

---

# 🖥️ 4. UI / UX PLANNING

## 📱 Expedition Planning Button Flow

### Step 1: Select Mountain
- Search bar
- Popular mountains list
- Saved climbs

---

### Step 2: Overview Screen
- Mountain stats:
  - ارتفاع (elevation)
  - Difficulty
  - Location
- Quick actions:
  - “Start Plan”
  - “View Routes”

---

### Step 3: Route Selection
- List of routes:
  - South Side (standard)
  - Pearly Gates
- Show:
  - Distance
  - Elevation gain
  - Difficulty

---

### Step 4: Itinerary Builder
**Timeline UI**
- Day 1: Approach
- Day 2: Summit push

Editable fields:
- Start time
- End time
- Camp elevation
- Notes

---

### Step 5: Map View
- Route overlay
- Waypoints:
  - Camps
  - Hazards
- Offline download toggle

---

### Step 6: Gear Checklist
- Toggle items
- Add custom gear
- Weight summary

---

### Step 7: Weather Panel
- 7-day forecast
- Summit vs base comparison
- Wind + temp graph

---

### Step 8: Team & Safety
- Add members
- Emergency contacts
- Export plan

---

### Step 9: Final Review
- Summary screen
- Export options:
  - PDF
  - GPX
- “Mark as Active Expedition”

---

# 🧾 5. EXAMPLE DATA — MOUNT HOOD CLIMB

## 🏔️ Mountain Info
- Name: Mount Hood
- Elevation: 11,249 ft
- Location: Oregon, USA
- Standard Route: South Side / Old Chute

---

## 🗺️ Route Details
- Distance: ~6.4 miles round trip
- Elevation Gain: ~5,400 ft
- Difficulty: Moderate (snow climb)
- Typical Time: 6–10 hours

---

## 🏕️ Sample Itinerary

### Day 1 — Approach
- Start: Timberline Lodge (~6,000 ft)
- End: Palmer Lift (~8,500 ft)
- Activity: Acclimatization hike
- Camp: Optional high camp

---

### Day 2 — Summit Push
- Start Time: 1:00 AM
- Key Waypoints:
  - Crater Rock
  - Hogsback ridge
  - Pearly Gates
- Summit: ~11,249 ft
- Turnaround Time: 9:00 AM

---

## 🌦️ Weather Example
- Base Temp: 35°F
- Summit Temp: 20°F
- Wind: 25 mph
- Conditions: Clear सुबह, बढ़ते clouds

---

## 🎒 Gear Checklist (Example)

### Essentials
- Mountaineering boots
- Crampons
- Ice axe
- Helmet

### Clothing
- Insulated jacket
- Shell layer
- Gloves (2 pairs)

### Safety
- Headlamp
- GPS / map
- First aid kit

---

## ⚠️ Hazards
- Falling ice near Crater Rock
- Crowded summit routes
- Rapid weather changes

---

## 🆘 Emergency Info
- Nearest Rescue: Hood River Crag Rats
- Emergency Frequency: (if applicable)
- Exit Route: Descend South Side

---

# 🚧 FINAL NOTES

- Start SIMPLE — most apps fail by overbuilding early
- Nail:
  - Offline reliability
  - Clean UI
  - Fast planning workflow

Then layer in intelligence later.

---
