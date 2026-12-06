export const INDORE_LOCATIONS = [
  { id: 'railway', name: 'Indore Railway Station', area: 'Chhoti Gwaltoli', lat: 22.7177, lng: 75.8693 },
  { id: 'bhawarkua', name: 'Bhawarkua Square', area: 'AB Road / Coaching Hub', lat: 22.6926, lng: 75.8676 },
  { id: 'palasia', name: 'Palasia Square', area: 'New Palasia / MG Road', lat: 22.7244, lng: 75.8839 },
  { id: 'vijay_nagar', name: 'Vijay Nagar Square', area: 'AB Road / IT & Commercial', lat: 22.7533, lng: 75.8937 },
  { id: 'rajwada', name: 'Rajwada Palace', area: 'Old Indore Heritage Core', lat: 22.7185, lng: 75.8548 },
  { id: 'lig', name: 'LIG Square', area: 'AB Road', lat: 22.7351, lng: 75.8895 },
  { id: 'ti_mall', name: 'Treasure Island (MG Road)', area: 'South Tukoganj', lat: 22.7209, lng: 75.8780 },
  { id: 'iet_davv', name: 'IET DAVV Campus', area: 'Khandwa Road', lat: 22.6811, lng: 75.8797 },
  { id: 'rau', name: 'Rau Circle', area: 'AB Road South', lat: 22.6368, lng: 75.8030 },
  { id: 'super_corridor', name: 'Super Corridor (TCS/Infosys)', area: 'West Indore Tech Park', lat: 22.7850, lng: 75.8140 },
];

export function estimateDistanceKm(pointA, pointB) {
  if (!pointA || !pointB) return 0;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(pointB.lat - pointA.lat);
  const dLng = toRad(pointB.lng - pointA.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(pointA.lat)) * Math.cos(toRad(pointB.lat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const roadKm = R * c * 1.25;
  return Math.round(Math.max(roadKm, 0.5) * 100) / 100;
}

export function estimateDurationMin(distanceKm) {
  return Math.max(4, Math.round((distanceKm / 26) * 60));
}

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toFixed(num % 1 === 0 ? 0 : 2)}`;
}
