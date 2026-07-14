# Sentinel-2 HTML Project Plan
**วางแผนการสร้าง sentinel2.html จาก GEE เฉพาะประเทศไทย ตลอดปี 2026**

## 📋 Project Overview
Create an interactive HTML visualization displaying Sentinel-2 median composite imagery for Thailand throughout 2026 (cloud-free) on a Google Maps satellite background.

---

## 🎯 Project Goals
- ✅ Extract Sentinel-2 imagery for Thailand (2026-01-01 to 2026-12-31)
- ✅ Generate median composite (best pixels, cloud-free)
- ✅ True Color (RGB) and NDVI visualization options
- ✅ Overlay on Google Maps satellite background
- ✅ Interactive map with layer controls
- ✅ Responsive HTML interface

---

## 📦 Components & Architecture

### 1. **Backend: Google Earth Engine Script**
Create a GEE script to:
- Load Sentinel-2 Level 2A data
- Filter by Thailand boundary (using Thailand.geojson)
- Filter by date: 2026-01-01 to 2026-12-31
- Apply cloud masking (QA60 band)
- Calculate NDVI (Normalized Difference Vegetation Index)
- Generate median composite
- Export as GeoTIFF/visualization

**GEE Code Structure:**
```javascript
// 1. Load Sentinel-2 collection
var sentinel2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(thailand)
  .filterDate('2026-01-01', '2026-12-31')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))

// 2. Cloud masking function
var maskClouds = function(image) { ... }

// 3. Apply cloud mask
var s2_masked = sentinel2.map(maskClouds)

// 4. Calculate NDVI
var ndvi = s2_masked.map(function(image) {
  return image.normalizedDifference(['B8', 'B4']).rename('NDVI')
})

// 5. Create median composite
var median_composite = s2_masked.median()
var ndvi_median = ndvi.median()

// 6. Visualize
var rgbVis = { bands: ['B4', 'B3', 'B2'], max: 3000 }
var ndviVis = { min: -1, max: 1, palette: ['blue', 'white', 'green'] }
```

### 2. **Frontend: HTML/Leaflet Map**
Create `sentinel2.html` with:
- Leaflet.js for interactive mapping
- Google Maps satellite layer
- Sentinel-2 composite layer (tiled from GEE)
- Layer controls (True Color / NDVI / Satellite)
- Thailand boundary overlay
- Info panel with metadata
- Date range display

### 3. **Data Flow**
```
GEE Script
    ↓
Sentinel-2 Collection (2026)
    ↓ Filter: Thailand, Date, Clouds
    ↓ Process: Cloud mask, Median composite
    ↓
Export/Visualize
    ↓
Web Map Tile Service (WMTS)
    ↓
Leaflet Map
    ↓
Browser Display
```

---

## 🔧 Implementation Steps

### Phase 1: Google Earth Engine Setup
1. **Create GEE Script** to process Sentinel-2 data
2. **Define Thailand boundary** from existing GeoJSON
3. **Cloud masking** using QA60 band
4. **Generate median composite** for 2026
5. **Export as Cloud Optimized GeoTIFF** or use as tile layer

### Phase 2: Frontend Development
1. **Create sentinel2.html** structure
2. **Set up Leaflet map** with Google Satellite base layer
3. **Add GEE tile layer** (True Color composite)
4. **Add NDVI layer** with colormap
5. **Implement layer controls** for switching views
6. **Add Thailand boundary overlay**
7. **Create info panels** with metadata

### Phase 3: Enhancement
1. **Date slider** to show monthly composites (optional)
2. **Statistics panel** (NDVI range, cloud percentage)
3. **Download functionality** for data
4. **Export map as image**

---

## 📊 Sentinel-2 Bands
| Band | Resolution | Use |
|------|-----------|-----|
| B2 (Blue) | 10m | True Color RGB |
| B3 (Green) | 10m | True Color RGB |
| B4 (Red) | 10m | True Color RGB, NDVI |
| B8 (NIR) | 10m | NDVI |
| QA60 | 60m | Cloud Masking |
| SCL | 20m | Scene Classification (alternative masking) |

**NDVI Formula:** (B8 - B4) / (B8 + B4)

---

## 📁 File Structure
```
d:/GeoAI/
├── sentinel2.html          [NEW] Interactive map
├── sentinel2_gee_script.js [NEW] GEE processing script
├── Thailand.geojson        [EXISTING]
├── Thailand.html           [EXISTING - reference]
├── Thailand-data.js        [EXISTING - reference]
└── note.md
```

---

## 🔐 Required APIs & Keys
1. **Google Earth Engine**: Free account (earth.google.com/engine)
2. **Google Maps API**: (optional, already using tiles)
3. **Leaflet.js**: CDN (free)

---

## 💻 Technology Stack
| Technology | Purpose |
|-----------|---------|
| Google Earth Engine | Sentinel-2 processing |
| Leaflet.js | Interactive mapping |
| Google Maps Tiles | Satellite background |
| GeoJSON | Thailand boundary |
| JavaScript | Frontend logic |
| HTML/CSS | UI/Styling |

---

## 📈 Expected Output
- Interactive web map showing Sentinel-2 2026 median composite
- True Color (RGB) visualization
- NDVI vegetation index
- Layer switching capability
- Thailand boundary overlay
- Responsive design for desktop/mobile

---

## 🚀 Next Steps
1. [ ] Develop Google Earth Engine script
2. [ ] Test Sentinel-2 processing for Thailand 2026
3. [ ] Generate export URL/tile layer
4. [ ] Create sentinel2.html with Leaflet
5. [ ] Integrate GEE tiles
6. [ ] Add layer controls & styling
7. [ ] Test & optimize performance
8. [ ] Document usage

---

## 📝 Notes
- **Cloud Coverage**: Setting 20% threshold for S2 collection filter
- **Data Period**: Full year 2026 (Jan 1 - Dec 31)
- **Resolution**: 10m (B2, B3, B4, B8)
- **Processing**: Median composite preferred for seasonal variation
- **Storage**: GEE handles processing; display via tiles

---

**Status**: 📋 Planning Phase
**Last Updated**: 2026-07-14
