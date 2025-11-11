import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icons for different vehicle statuses
const createVehicleIcon = (status) => {
  const colors = {
    active: '#4CAF50',
    idle: '#FF9800',
    cancelled: '#F44336',
    completed: '#2196F3'
  };

  return L.divIcon({
    className: 'custom-vehicle-marker',
    html: `
      <div style="
        background-color: ${colors[status] || colors.active};
        width: 35px;
        height: 35px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 18px;
      ">
        🚚
      </div>
    `,
    iconSize: [35, 35],
    iconAnchor: [17, 17],
  });
};

// Component to adjust map bounds
const MapBounds = ({ vehicles }) => {
  const map = useMap();

  React.useEffect(() => {
    if (vehicles.length > 0) {
      const bounds = vehicles
        .filter(v => v.location && v.location.lat && v.location.lng)
        .map(v => [v.location.lat, v.location.lng]);
      
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [vehicles, map]);

  return null;
};

const Map = ({ vehicles, selectedVehicle, onVehicleSelect }) => {
  // Calculate center position
  const centerPosition = vehicles.length > 0 && vehicles[0].location
    ? [vehicles[0].location.lat, vehicles[0].location.lng]
    : [39.8283, -98.5795]; // Center of USA as default

  // Route colors
  const routeColors = {
    active: '#4CAF50',
    idle: '#FF9800',
    cancelled: '#F44336',
    completed: '#2196F3'
  };

  return (
    <div className="map-wrapper">
      <MapContainer
        center={centerPosition}
        zoom={6}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapBounds vehicles={vehicles} />

        {/* Draw routes */}
        {vehicles.map(vehicle => (
          vehicle.route && vehicle.route.length > 1 && (
            <Polyline
              key={`route-${vehicle.id}`}
              positions={vehicle.route.map(r => [r.lat, r.lng])}
              color={routeColors[vehicle.status] || routeColors.active}
              weight={selectedVehicle?.id === vehicle.id ? 4 : 2}
              opacity={selectedVehicle?.id === vehicle.id ? 1 : 0.6}
              dashArray={vehicle.status === 'cancelled' ? '5, 5' : 'none'}
            />
          )
        ))}

        {/* Vehicle markers */}
        {vehicles.map(vehicle => (
          <Marker
            key={vehicle.id}
            position={[vehicle.location.lat, vehicle.location.lng]}
            icon={createVehicleIcon(vehicle.status)}
            eventHandlers={{
              click: () => onVehicleSelect(vehicle),
            }}
          >
            <Popup>
              <div className="vehicle-popup">
                <h3>{vehicle.name}</h3>
                <p><strong>Status:</strong> {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}</p>
                <p><strong>Speed:</strong> {vehicle.speed.toFixed(1)} km/h</p>
                <p><strong>Distance:</strong> {vehicle.distance.toFixed(1)} km</p>
                <p><strong>Battery:</strong> {vehicle.battery.toFixed(1)}%</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default Map;
