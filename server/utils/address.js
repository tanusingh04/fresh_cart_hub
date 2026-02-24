import { getDistance } from 'geolib';

// Pincode 208007 coordinates (Kanpur, Uttar Pradesh, India)
const BASE_PINCODE = '208007';
const BASE_COORDINATES = {
  latitude: 26.4499,
  longitude: 80.3319
};

// Delivery range in meters (5km = 5000 meters)
const DELIVERY_RANGE_METERS = 5000;

// Pincode to coordinates mapping (simplified - in production, use a geocoding service)
const PINCODE_COORDINATES = {
  '208007': { latitude: 26.4499, longitude: 80.3319 },
  '208001': { latitude: 26.4499, longitude: 80.3319 },
  '208002': { latitude: 26.4600, longitude: 80.3400 },
  '208003': { latitude: 26.4500, longitude: 80.3200 },
  '208004': { latitude: 26.4400, longitude: 80.3500 },
  '208005': { latitude: 26.4700, longitude: 80.3300 },
  '208006': { latitude: 26.4300, longitude: 80.3100 },
  '208008': { latitude: 26.4600, longitude: 80.3000 },
  '208009': { latitude: 26.4800, longitude: 80.3400 },
  '208010': { latitude: 26.4200, longitude: 80.3600 },
  '208011': { latitude: 26.4900, longitude: 80.3200 },
  '208012': { latitude: 26.4100, longitude: 80.3300 },
  '208013': { latitude: 26.5000, longitude: 80.3500 },
  '208014': { latitude: 26.4000, longitude: 80.3000 },
  '208015': { latitude: 26.5100, longitude: 80.3100 },
  '208016': { latitude: 26.3900, longitude: 80.3400 },
  '208017': { latitude: 26.5200, longitude: 80.3300 },
  '208018': { latitude: 26.3800, longitude: 80.3200 },
  '208019': { latitude: 26.5300, longitude: 80.3400 },
  '208020': { latitude: 26.3700, longitude: 80.3500 }
};

export const getCoordinatesFromPincode = (pincode) => {
  // If we have the pincode in our mapping, use it
  if (PINCODE_COORDINATES[pincode]) {
    return PINCODE_COORDINATES[pincode];
  }
  
  // Otherwise, estimate based on pincode proximity
  // This is a simplified approach - in production, use a proper geocoding API
  const baseLat = BASE_COORDINATES.latitude;
  const baseLng = BASE_COORDINATES.longitude;
  
  // Simple estimation: add small random offset for nearby pincodes
  const pincodeNum = parseInt(pincode);
  const basePincodeNum = parseInt(BASE_PINCODE);
  const diff = pincodeNum - basePincodeNum;
  
  // Rough estimation: 1 pincode difference ≈ 0.01 degrees (roughly 1km)
  return {
    latitude: baseLat + (diff * 0.001),
    longitude: baseLng + (diff * 0.001)
  };
};

export const calculateDistance = (pincode1, pincode2) => {
  const coords1 = getCoordinatesFromPincode(pincode1);
  const coords2 = getCoordinatesFromPincode(pincode2);
  
  return getDistance(coords1, coords2);
};

export const isWithinDeliveryRange = (pincode) => {
  if (!pincode || pincode.length !== 6) {
    return false;
  }
  
  const distance = calculateDistance(BASE_PINCODE, pincode);
  return distance <= DELIVERY_RANGE_METERS;
};

export const validateAddress = (address) => {
  const { pincode, latitude, longitude } = address;
  
  // If coordinates are provided, use them directly
  if (latitude && longitude) {
    const distance = getDistance(
      BASE_COORDINATES,
      { latitude, longitude }
    );
    return {
      valid: distance <= DELIVERY_RANGE_METERS,
      distance: distance,
      distanceKm: (distance / 1000).toFixed(2)
    };
  }
  
  // Otherwise, use pincode
  if (!pincode) {
    return {
      valid: false,
      error: 'Pincode is required'
    };
  }
  
  const distance = calculateDistance(BASE_PINCODE, pincode);
  return {
    valid: distance <= DELIVERY_RANGE_METERS,
    distance: distance,
    distanceKm: (distance / 1000).toFixed(2)
  };
};

