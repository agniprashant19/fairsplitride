import { useEffect, useRef } from 'react';
import L from 'leaflet';

function createPinIcon(label, bgColor, textColor = '#FFFFFF') {
  return L.divIcon({
    className: 'custom-fairsplit-pin',
    html: `<div style="
      background:${bgColor};
      color:${textColor};
      border:2px solid #FFFFFF;
      box-shadow:0 2px 6px rgba(0,0,0,0.28);
      border-radius:8px;
      padding:3px 8px;
      font-size:11px;
      font-weight:700;
      white-space:nowrap;
      transform:translate(-50%,-50%);
      display:inline-block;
    ">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function RouteMap({
  pickup = null,
  destination = null,
  partnerPickup = null,
  partnerDestination = null,
  heightClass = 'h-80',
  interactiveMode = null, // 'pickup' | 'destination' | null
  onMapSelect = null,
  progressPct = null,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const onMapSelectRef = useRef(onMapSelect);
  const interactiveModeRef = useRef(interactiveMode);

  onMapSelectRef.current = onMapSelect;
  interactiveModeRef.current = interactiveMode;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [22.7196, 75.8577], // Indore center
      zoom: 12,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on('click', (e) => {
      if (interactiveModeRef.current && onMapSelectRef.current) {
        onMapSelectRef.current(interactiveModeRef.current, {
          name: `Custom Pin (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`,
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5)),
        });
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints = [];

    if (pickup?.lat && pickup?.lng) {
      L.marker([pickup.lat, pickup.lng], {
        icon: createPinIcon('Pickup', '#111827', '#FACC15'),
      })
        .bindPopup(`<strong>Pickup:</strong> ${pickup.name}`)
        .addTo(group);
      boundsPoints.push([pickup.lat, pickup.lng]);
    }

    if (destination?.lat && destination?.lng) {
      L.marker([destination.lat, destination.lng], {
        icon: createPinIcon('Drop', '#FACC15', '#111827'),
      })
        .bindPopup(`<strong>Destination:</strong> ${destination.name}`)
        .addTo(group);
      boundsPoints.push([destination.lat, destination.lng]);
    }

    if (pickup?.lat && destination?.lat) {
      L.polyline(
        [
          [pickup.lat, pickup.lng],
          [destination.lat, destination.lng],
        ],
        { color: '#111827', weight: 4, opacity: 0.9 }
      ).addTo(group);

      // Show simulated vehicle marker along the route if progressPct is provided
      if (typeof progressPct === 'number' && progressPct > 0 && progressPct < 100) {
        const t = progressPct / 100;
        const simLat = pickup.lat + (destination.lat - pickup.lat) * t;
        const simLng = pickup.lng + (destination.lng - pickup.lng) * t;
        L.marker([simLat, simLng], {
          icon: createPinIcon(`Cab (${progressPct}%)`, '#2563EB', '#FFFFFF'),
        })
          .bindPopup('Simulated vehicle progress (demo tracking)')
          .addTo(group);
      }
    }

    if (partnerPickup?.lat && partnerPickup?.lng) {
      L.marker([partnerPickup.lat, partnerPickup.lng], {
        icon: createPinIcon('Partner Pickup', '#0F766E', '#FFFFFF'),
      })
        .bindPopup(`<strong>Co-Passenger Pickup:</strong> ${partnerPickup.name}`)
        .addTo(group);
      boundsPoints.push([partnerPickup.lat, partnerPickup.lng]);
    }

    if (partnerDestination?.lat && partnerDestination?.lng) {
      L.marker([partnerDestination.lat, partnerDestination.lng], {
        icon: createPinIcon('Partner Drop', '#0F766E', '#FFFFFF'),
      })
        .bindPopup(`<strong>Co-Passenger Drop:</strong> ${partnerDestination.name}`)
        .addTo(group);
      boundsPoints.push([partnerDestination.lat, partnerDestination.lng]);
    }

    if (partnerPickup?.lat && partnerDestination?.lat) {
      L.polyline(
        [
          [partnerPickup.lat, partnerPickup.lng],
          [partnerDestination.lat, partnerDestination.lng],
        ],
        { color: '#0F766E', weight: 3, dashArray: '6 6', opacity: 0.85 }
      ).addTo(group);
    }

    if (boundsPoints.length >= 2) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [42, 42] });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 13);
    }
  }, [pickup, destination, partnerPickup, partnerDestination, progressPct]);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
      <div ref={containerRef} className={`w-full ${heightClass}`} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
        <span>Map powered by OpenStreetMap &amp; Leaflet</span>
        <span className="font-medium text-neutral-700">
          {interactiveMode
            ? `Click anywhere on map to place ${interactiveMode.toUpperCase()} pin`
            : 'Simulated straight-corridor route preview (no paid Directions API)'}
        </span>
      </div>
    </div>
  );
}
