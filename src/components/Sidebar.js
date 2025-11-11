import React from 'react';

const Sidebar = ({ isOpen, vehicles, selectedVehicle, onVehicleSelect }) => {
  const getStatusColor = (status) => {
    const colors = {
      active: '#4CAF50',
      idle: '#FF9800',
      cancelled: '#F44336',
      completed: '#2196F3'
    };
    return colors[status] || colors.active;
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h2>Vehicles</h2>
      </div>

      <div className="vehicles-list">
        {vehicles.length === 0 ? (
          <div style={{ padding: '1rem', textAlign: 'center', color: '#999' }}>
            No vehicles available
          </div>
        ) : (
          vehicles.map(vehicle => (
            <div
              key={vehicle.id}
              className={`vehicle-list-item ${selectedVehicle?.id === vehicle.id ? 'selected' : ''}`}
              onClick={() => onVehicleSelect(vehicle)}
            >
              <div className="vehicle-list-header">
                <span className="vehicle-name">{vehicle.name}</span>
                <span 
                  className="vehicle-status-dot"
                  style={{ backgroundColor: getStatusColor(vehicle.status) }}
                />
              </div>
              
              <div className="vehicle-list-details">
                <div className="detail">
                  <span className="label">Speed:</span>
                  <span className="value">{vehicle.speed.toFixed(1)} km/h</span>
                </div>
                <div className="detail">
                  <span className="label">Distance:</span>
                  <span className="value">{vehicle.distance.toFixed(1)} km</span>
                </div>
                <div className="detail">
                  <span className="label">Battery:</span>
                  <span className="value">{vehicle.battery.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
