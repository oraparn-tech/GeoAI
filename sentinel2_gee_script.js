// ============================================================
// Sentinel-2 Cloud-Free Median Composite - เฉพาะประเทศไทย - ปี 2026
// วิธีใช้: คัดลอกโค้ดทั้งหมดนี้ไปวางใน GEE Code Editor
//          (https://code.earthengine.google.com) แล้วกด Run
// ============================================================

// 1. ขอบเขตประเทศไทย
var thailand = ee.FeatureCollection('FAO/GAUL/2015/level0')
  .filter(ee.Filter.eq('ADM0_NAME', 'Thailand'));
var thailandGeom = thailand.geometry();

// 2. ช่วงเวลา
//    หมายเหตุ: ปี 2026 ยังไม่จบ (วันนี้ 14 ก.ค. 2026)
//    endDate ตั้งเป็น 2026-12-31 ไว้ก่อน แต่ผลลัพธ์จะมีข้อมูลจริงถึงประมาณกลางปีเท่านั้น
//    ถ้าต้องการเฉพาะข้อมูลที่มีจริง ให้เปลี่ยน endDate เป็นวันที่ปัจจุบัน
var startDate = '2026-01-01';
var endDate   = '2026-12-31';

// 3. Sentinel-2 Surface Reflectance (Harmonized)
var s2Sr = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterDate(startDate, endDate)
  .filterBounds(thailandGeom);

// 4. Sentinel-2 Cloud Probability (ใช้ทำ cloud mask)
var s2Clouds = ee.ImageCollection('COPERNICUS/S2_CLOUD_PROBABILITY')
  .filterDate(startDate, endDate)
  .filterBounds(thailandGeom);

// 5. Join สอง collection ด้วย system:index เดียวกัน
var s2SrWithCloudMask = ee.Join.saveFirst('cloud_mask').apply({
  primary: s2Sr,
  secondary: s2Clouds,
  condition: ee.Filter.equals({
    leftField: 'system:index',
    rightField: 'system:index'
  })
});

// 6. ฟังก์ชันมาสก์เมฆ (cloud probability > threshold จะถูกตัดออก)
var CLOUD_FILTER = 60; // % ปรับได้ (ยิ่งต่ำ ยิ่งเข้มงวด แต่ภาพอาจขาดมากขึ้น)

function maskClouds(image) {
  var clouds = ee.Image(image.get('cloud_mask')).select('probability');
  var isNotCloud = clouds.lt(CLOUD_FILTER);
  return image.updateMask(isNotCloud).divide(10000) // scale reflectance 0-1
    .copyProperties(image, ['system:time_start']);
}

// 7. มาสก์เมฆทุกภาพ แล้วทำ median composite
var s2CloudMasked = ee.ImageCollection(s2SrWithCloudMask).map(maskClouds);
var composite = s2CloudMasked.median().clip(thailandGeom);

// 8. Visualization parameters
//    หมายเหตุ: ภาพผ่าน .divide(10000) แล้ว ค่า reflectance จึงอยู่ช่วง 0-1
var visParamsTrueColor = {
  bands: ['B4', 'B3', 'B2'],
  min: 0,
  max: 0.3,
  gamma: 1.1
};

var visParamsFalseColor = { // false color เน้นพืชพรรณ (สีแดง = พืช)
  bands: ['B8', 'B4', 'B3'],
  min: 0,
  max: 0.35,
  gamma: 1.1
};

// 9. แสดงผลใน Code Editor เพื่อตรวจสอบก่อน
Map.centerObject(thailand, 6);
Map.addLayer(composite, visParamsTrueColor, 'Sentinel-2 Median 2026 (True Color)');
Map.addLayer(composite, visParamsFalseColor, 'Sentinel-2 Median 2026 (False Color)', false);
Map.addLayer(
  thailand.style({ color: 'yellow', fillColor: '00000000', width: 2 }),
  {},
  'ขอบเขตประเทศไทย'
);

// 10. ขอ Tile URL สำหรับนำไปฝังใน sentinel2.html
//     รันแล้วดูผลลัพธ์ในแท็บ Console (ด้านขวาของ Code Editor)
var mapId = composite.getMapId(visParamsTrueColor);
print('=== คัดลอก URL นี้ไปวางแทน GEE_TILE_URL_HERE ในไฟล์ sentinel2.html ===');
print(mapId.urlFormat);

// 11. (ทางเลือก) ตรวจสอบจำนวนภาพที่ใช้ทำ composite ในพื้นที่ไทย
print('จำนวนภาพ Sentinel-2 หลังมาสก์เมฆ ที่ใช้ทำ composite:', s2CloudMasked.size());

// ============================================================
// หมายเหตุสำคัญ:
// - Tile URL ที่ได้จาก getMap() ผูกกับโปรเจกต์ GEE ของบัญชีคุณ
//   ใช้งานต่อเนื่องได้ แต่ไม่ควรแชร์เป็นสาธารณะวงกว้าง เพราะกิน quota ของบัญชีคุณ
// - ถ้าต้องการ URL ที่เสถียรระยะยาวสำหรับ production จริง
//   แนะนำ export เป็น Cloud-Optimized GeoTIFF ขึ้น Cloud Storage แล้วเสิร์ฟ tile เอง
// ============================================================
