// ====================================================================
// Google Earth Engine - Sentinel-2 Processing Script
// Thailand 2026 Median Composite (Cloud-Free)
// ====================================================================

// Thailand boundary (from existing GeoJSON)
// Alternative: Can import as Fusion Table or FeatureCollection
var thailand = ee.FeatureCollection([
  ee.Feature(
    ee.Geometry.Polygon([[
      [97.347, 5.612],   // Southwest corner
      [105.637, 5.612],  // Southeast corner
      [105.637, 20.463], // Northeast corner
      [97.347, 20.463]   // Northwest corner
    ]]),
    { name: 'Thailand' }
  )
]);

// ====================================================================
// 1. LOAD SENTINEL-2 DATA
// ====================================================================
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(thailand)
  .filterDate('2026-01-01', '2026-12-31')
  .filter(ee.Filter.lte('CLOUDY_PIXEL_PERCENTAGE', 20));

print('Sentinel-2 Images Found:', s2.size());
print('Date Range:', s2.first().get('system:time_start'), 'to', s2.last().get('system:time_end'));

// ====================================================================
// 2. CLOUD MASKING FUNCTION (QA60 Band)
// ====================================================================
function maskClouds(image) {
  var qa = image.select('QA60');
  
  // Bits 10 and 11 are clouds and cirrus, respectively
  var cloudBitMask = (1 << 10);
  var cirrusBitMask = (1 << 11);
  
  // Both flags should be set to zero, indicating clear conditions
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));
  
  return image.updateMask(mask)
    .select('B[0-9]*')  // Select only bands B0-B9
    .divide(10000);     // Scale to 0-1 range
}

// ====================================================================
// 3. APPLY CLOUD MASK
// ====================================================================
var s2_masked = s2.map(maskClouds);

print('Images after cloud masking:', s2_masked.size());

// ====================================================================
// 4. CALCULATE NDVI (Normalized Difference Vegetation Index)
// ====================================================================
function calcNDVI(image) {
  var ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI');
  return image.addBands(ndvi);
}

var s2_ndvi = s2_masked.map(calcNDVI);

// ====================================================================
// 5. GENERATE MEDIAN COMPOSITE
// ====================================================================
var median_composite = s2_masked.median();
var ndvi_composite = s2_ndvi.select('NDVI').median();

print('Median composite created');

// ====================================================================
// 6. VISUALIZATION PARAMETERS
// ====================================================================

// True Color RGB (Band 4, 3, 2)
var rgbVis = {
  bands: ['B4', 'B3', 'B2'],
  min: 0,
  max: 0.3,
  gamma: 1.4
};

// NDVI Visualization
var ndviVis = {
  min: -1,
  max: 1,
  palette: ['blue', 'white', 'green']
};

// NDVI with better contrast
var ndviVis_contrast = {
  min: 0,
  max: 0.8,
  palette: [
    'FF0000',  // Red: No vegetation
    'FFA500',  // Orange: Low vegetation
    'FFFF00',  // Yellow: Medium vegetation
    '00FF00',  // Green: High vegetation
    '006400'   // Dark green: Very high vegetation
  ]
};

// False Color (NIR, Red, Green) - for vegetation analysis
var falseColorVis = {
  bands: ['B8', 'B4', 'B3'],
  min: 0,
  max: 0.3,
  gamma: 1.2
};

// ====================================================================
// 7. ADD VISUALIZATION LAYERS TO MAP
// ====================================================================

Map.setCenter(100.5, 13.0, 6);

// Add True Color composite
Map.addLayer(
  median_composite,
  rgbVis,
  'Sentinel-2 True Color (2026 Median)'
);

// Add NDVI composite
Map.addLayer(
  ndvi_composite,
  ndviVis_contrast,
  'NDVI (2026 Median)',
  false  // Hidden by default
);

// Add False Color composite
Map.addLayer(
  median_composite,
  falseColorVis,
  'False Color - Vegetation (2026 Median)',
  false  // Hidden by default
);

// Add Thailand boundary
Map.addLayer(
  thailand.style({ color: 'FF0000', fillColor: '00000000', width: 2 }),
  {},
  'Thailand Boundary'
);

// ====================================================================
// 8. EXPORT OPTIONS
// ====================================================================

// Option 1: Export as Cloud Optimized GeoTIFF (for web mapping)
Export.image.toDrive({
  image: median_composite.select(['B4', 'B3', 'B2']),
  description: 'sentinel2_thailand_2026_truecolor',
  scale: 10,
  region: thailand.geometry().bounds(),
  fileFormat: 'GeoTIFF',
  crs: 'EPSG:4326'
});

// Option 2: Export NDVI
Export.image.toDrive({
  image: ndvi_composite,
  description: 'sentinel2_thailand_2026_ndvi',
  scale: 10,
  region: thailand.geometry().bounds(),
  fileFormat: 'GeoTIFF',
  crs: 'EPSG:4326'
});

// ====================================================================
// 9. STATISTICS
// ====================================================================

var stats = ndvi_composite.reduceRegion({
  reducer: ee.Reducer.minMax().combine(ee.Reducer.mean(), null, true),
  geometry: thailand.geometry(),
  scale: 100
});

print('NDVI Statistics (2026 Median):', stats);

// Cloud coverage before processing
var cloudStats = s2.first().get('CLOUDY_PIXEL_PERCENTAGE');
print('Initial Cloud Coverage (%):', cloudStats);

// ====================================================================
// 10. ADVANCED: MONTHLY COMPOSITES (Optional)
// ====================================================================

// Uncomment to create monthly composites
/*
var months = [
  {start: '2026-01-01', end: '2026-01-31', label: 'January'},
  {start: '2026-02-01', end: '2026-02-28', label: 'February'},
  // ... continue for all months
];

months.forEach(function(month) {
  var monthlyComposite = s2_masked
    .filterDate(month.start, month.end)
    .median();
  
  Map.addLayer(monthlyComposite, rgbVis, 'S2 ' + month.label + ' 2026', false);
});
*/

// ====================================================================
print('Script completed successfully!');
print('True Color and NDVI composites available for visualization');
print('Export tasks created - check Tasks panel to run');
// ====================================================================
