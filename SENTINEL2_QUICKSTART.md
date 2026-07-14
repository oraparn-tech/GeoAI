# Sentinel-2 Thailand 2026 - Quick Start Guide
## วัสดุประกอบการใช้งาน

---

## 📦 Files Created

| File | Purpose | Status |
|------|---------|--------|
| **sentinel2.html** | Interactive web map | ✅ Ready to use |
| **sentinel2_gee_script.js** | GEE processing script | ⚙️ Ready for GEE console |
| **SENTINEL2_PLAN.md** | Full project plan | 📋 Reference document |

---

## 🚀 Quick Start Steps

### Step 1: Set Up Google Earth Engine
1. Go to [Google Earth Engine Console](https://code.earthengine.google.com/)
2. Copy contents of `sentinel2_gee_script.js`
3. Paste into GEE Script Editor
4. Click **Run** button
5. Check the Console and Map tabs

### Step 2: Export Data from GEE
- In the **Tasks** tab, you'll see export jobs:
  - `sentinel2_thailand_2026_truecolor` (RGB bands)
  - `sentinel2_thailand_2026_ndvi` (Vegetation index)
- Click **RUN** to export to Google Drive
- After export, download the GeoTIFF files

### Step 3: View the Interactive Map
1. Open `sentinel2.html` in a web browser
2. Default shows:
   - 🛰️ Google Satellite background
   - 🔴 Thailand boundary (red outline)
   - 📊 Data information panels
3. Use layer control (top-left) to switch views

### Step 4: (Optional) Add GEE Tile Layer
For advanced use with GEE tiles:
1. In GEE console, click "Map" icon on visualization
2. Get Map ID and token
3. Update tile URLs in `sentinel2.html`:
```javascript
// Line 183-189: Update URL with actual GEE Map ID
const sentinel2TrueColor = L.tileLayer(
  'https://earthengine.googleapis.com/v1alpha/projects/earthengine-legacy/maps/{YOUR_MAP_ID}/tiles/{z}/{x}/{y}'
);
```

---

## 🗺️ Map Features

### Base Layers
- 🗺️ **Google Maps** - Road map
- 🛰️ **Google Satellite** (DEFAULT)
- 🗺️ **Google Hybrid** - Satellite + roads

### Overlay Layers
- 🔴 **Thailand Boundary** - Country border

### Controls
- 📑 **Layer Control** (top-left) - Switch between views
- 📍 **Zoom** (top-right) - In/Out, Reset
- 📥 **Download** (bottom-left) - Export map image
- 🖥️ **Fullscreen** (bottom-left)
- 🔄 **Reset** (bottom-left)

### Information Panels
- 📊 **Data Details** - Period, resolution, cloud filter
- 🎨 **Legend** - True Color and NDVI explanations

---

## 📊 Data Details

**Sentinel-2 Mission Facts:**
- **Satellite**: Copernicus Sentinel-2 (ESA)
- **Spatial Resolution**: 10m (Bands B2, B3, B4, B8)
- **Temporal Resolution**: 5 days (with twin satellite)
- **Spectral Bands**: 13 bands
- **Scene Size**: 110 × 110 km

**Thailand 2026 Composite:**
```
Data Period:     2026-01-01 to 2026-12-31 (full year)
Geographic Area: Thailand (5.6°N - 20.5°N, 97.3°E - 105.6°E)
Cloud Filter:    ≤ 20% cloud cover
Processing:      Median composite (best pixels)
Bands Used:      
  - B2 (Blue):  490 nm
  - B3 (Green): 560 nm
  - B4 (Red):   665 nm
  - B8 (NIR):   842 nm
NDVI Formula:    (B8 - B4) / (B8 + B4)
```

---

## 🎯 Visualizations Explained

### 1. True Color (RGB)
- **Formula**: Band 4 (Red), Band 3 (Green), Band 2 (Blue)
- **Appearance**: Natural colors like satellite photo
- **Use**: Land use, vegetation, water bodies, urban areas
- **Scale**: 0 (dark) to 1 (bright)

### 2. False Color (NIR-R-G)
- **Formula**: Band 8 (NIR), Band 4 (Red), Band 3 (Green)
- **Appearance**: Vegetation appears RED
- **Use**: Vegetation analysis, crop monitoring
- **Note**: Near-Infrared light reveals healthy vegetation

### 3. NDVI (Normalized Difference Vegetation Index)
- **Formula**: (B8 - B4) / (B8 + B4)
- **Range**: -1.0 (no vegetation) to +1.0 (dense vegetation)
- **Colors**: 
  - 🔵 Blue: Water / No vegetation
  - ⚪ White: Sparse vegetation
  - 🟢 Green: Moderate vegetation
  - 🟩 Dark Green: Dense vegetation
- **Use**: Crop health, vegetation mapping, deforestation monitoring

---

## 💻 Technology Stack

```
Frontend:
├── Leaflet.js (v1.9.4) - Interactive mapping library
├── HTML5 - Page structure
├── CSS3 - Styling & responsive design
└── JavaScript (ES6) - Interactivity

Backend:
├── Google Earth Engine - Satellite data processing
├── Sentinel-2 - Satellite imagery source
└── Google Maps API - Base tiles

Data:
├── Sentinel-2 Level 2A - Surface reflectance
├── GeoJSON - Thailand boundary
└── Web Mercator (EPSG:4326) - Coordinate system
```

---

## 🔧 Customization Guide

### Change Center Location
```javascript
// Line 115: CONFIG object
const CONFIG = {
  center: [13.2, 101.0],  // [Latitude, Longitude]
  zoom: 6,
};
```

### Change Date Range
```javascript
// In GEE script, line 21
.filterDate('2026-01-01', '2026-12-31')

// Or for specific month:
.filterDate('2026-06-01', '2026-06-30')  // June only
```

### Adjust Cloud Threshold
```javascript
// In GEE script, line 25
.filter(ee.Filter.lte('CLOUDY_PIXEL_PERCENTAGE', 20))  // Max 20% clouds

// More clouds allowed:
.filter(ee.Filter.lte('CLOUDY_PIXEL_PERCENTAGE', 40))  // Max 40% clouds
```

### Change Visualization Colors
```javascript
// In GEE script, lines 90-110
var ndviVis_contrast = {
  palette: [
    '#FF0000',  // Red
    '#FFA500',  // Orange
    '#FFFF00',  // Yellow
    '#00FF00',  // Green
    '#006400'   // Dark green
  ]
};
```

---

## 📱 Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | Latest | ✅ Full support |
| Firefox | Latest | ✅ Full support |
| Safari | Latest | ✅ Full support |
| Edge | Latest | ✅ Full support |
| Mobile Safari | Latest | ⚠️ Limited (small screen) |
| Chrome Mobile | Latest | ⚠️ Limited (small screen) |

---

## 🐛 Troubleshooting

### Problem: Map not showing tiles
**Solution**: 
- Check internet connection
- Clear browser cache
- Try a different browser
- Check GEE export status

### Problem: Layers not visible
**Solution**:
- Click layer control (top-left)
- Make sure layer is checked
- Adjust zoom level
- Check layer opacity

### Problem: GEE script not running
**Solution**:
- Verify GEE account login
- Check script syntax
- Ensure Thailand boundary is loaded
- Check console for errors

### Problem: Slow map performance
**Solution**:
- Reduce zoom level
- Close unnecessary browser tabs
- Clear browser cache
- Use a faster internet connection

---

## 📚 Resources

**Google Earth Engine:**
- [Official Documentation](https://developers.google.com/earth-engine)
- [JavaScript API Guide](https://developers.google.com/earth-engine/guides/getstarted)
- [Sentinel-2 Bands](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED)

**Sentinel-2:**
- [ESA Mission Overview](https://sentinel.esa.int/web/sentinel/missions/sentinel-2)
- [Band Specifications](https://earth.esa.int/eogateway/missions/sentinel-2/description)
- [Data Access](https://scihub.copernicus.eu/)

**Leaflet.js:**
- [Official Website](https://leafletjs.com/)
- [Documentation](https://leafletjs.com/reference.html)
- [Plugins](https://leafletjs.com/plugins.html)

---

## 📝 Notes

- **Data Update Frequency**: Annual (available after Dec 31, 2026)
- **File Size**: GeoTIFF files typically 500MB - 2GB depending on region
- **Processing Time**: GEE export typically takes 5-30 minutes
- **Storage**: Keep GeoTIFF files for future reference

---

## ✅ Implementation Checklist

- [ ] Create GEE account (earth.google.com/engine)
- [ ] Copy GEE script to console
- [ ] Run GEE script and verify visualization
- [ ] Export GeoTIFF files to Google Drive
- [ ] Download exported files
- [ ] Open sentinel2.html in browser
- [ ] Test layer controls
- [ ] Test map interactions (zoom, pan, click)
- [ ] Customize for your needs (optional)
- [ ] Deploy online (optional)

---

**Created**: 2026-07-14  
**Status**: ✅ Complete  
**Version**: 1.0  
**Language**: EN / Thai (ไทย)

---

*For questions or customization, refer to SENTINEL2_PLAN.md for full documentation.*
