export function latLngToVector3(lat: number, lng: number, radius: number = 1.5): [number, number, number] {
  // Convert lat/lng to radians
  const latRad = lat * Math.PI / 180;
  const lngRad = (lng + 90) * Math.PI / 180; // Adjust longitude by 90 degrees
  
  // Convert to 3D coordinates on sphere surface
  // For Three.js globe texture orientation:
  // X: right (longitude component)
  // Y: up (latitude component)
  // Z: forward (depth component)
  const x = radius * Math.cos(latRad) * Math.sin(lngRad);
  const y = radius * Math.sin(latRad);
  const z = radius * Math.cos(latRad) * Math.cos(lngRad);
  
  return [x, y, z];
}

export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
} 