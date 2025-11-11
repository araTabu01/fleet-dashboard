import React from 'react';
import { formatDate } from '../utils/dataProcessor';

const VehicleCard = ({ vehicle }) => {
  const getStatusColor = (status) => {
    const colors = {
      active: '#4CAF50',
      idle: '#FF9800',
      cancelled: '#F44336',
      completed: '#2196F3'
    };
    return colors[status] || colors.active;
  };

  const getStatusIcon = (status) => {
    const icons = {
      active: '✓',
      idle: '⏸',
      cancelled: '✕',
      completed: '✓'
    };
    return icons[status] || icons.active;
  };

  const progressPercentage = vehicle.plannedDistance > 0 
    ? (vehicle.distance / vehicle.plannedDistance) * 100 
    : 0;

  return (
    <div className="vehicle-card">
      <div className="card-header">
        <h2>{vehicle.name}</h2>
        <span 
          className="status-badge"
          style={{ backgroundColor: getStatusColor(vehicle.status) }}
        >
          {getStatusIcon(vehicle.status)} {vehicle.status.toUpperCase()}
        </span>
      </div>

      <div className="vehicle-metrics">
        <div className="metric-item">
          <span className="metric-label">Speed</span>
          <span className="metric-value">{vehicle.speed.toFixed(1)} <small>km/h</small></span>
        </div>
        
        <div className="metric-item">
          <span className="metric-label">Battery</span>
          <div className="progress-bar-container">
            <div 
              className="progress-bar"
              style={{ 
                width: `${vehicle.battery}%`,
                backgroundColor: vehicle.battery < 20 ? '#F44336' : vehicle.battery < 50 ? '#FF9800' : '#4CAF50'
              }}
            />
          </div>
          <span className="metric-value">{vehicle.battery.toFixed(1)}%</span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Fuel</span>
          <div className="progress-bar-container">
            <div 
              className="progress-bar"
              style={{ 
                width: `${vehicle.fuel}%`,
                backgroundColor: vehicle.fuel < 20 ? '#F44336' : vehicle.fuel < 50 ? '#FF9800' : '#2196F3'
              }}
            />
          </div>
          <span className="metric-value">{vehicle.fuel.toFixed(1)}%</span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Trip Progress</span>
          <div className="progress-bar-container">
            <div 
              className="progress-bar"
              style={{ 
                width: `${Math.min(progressPercentage, 100)}%`,
                backgroundColor: '#9C27B0'
              }}
            />
          </div>
          <span className="metric-value">
            {vehicle.distance.toFixed(1)} / {vehicle.plannedDistance.toFixed(1)} km
          </span>
        </div>
      </div>

      <div className="vehicle-details">
        <div className="detail-row">
          <span className="detail-label">Trip ID:</span>
          <span className="detail-value">{vehicle.tripId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Location:</span>
          <span className="detail-value">
            {vehicle.location.lat.toFixed(4)}, {vehicle.location.lng.toFixed(4)}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Signal:</span>
          <span className="detail-value" style={{
            color: vehicle.signalQuality === 'excellent' ? '#4CAF50' : 
                   vehicle.signalQuality === 'good' ? '#2196F3' : '#FF9800'
          }}>
            {vehicle.signalQuality}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Last Update:</span>
          <span className="detail-value">{formatDate(vehicle.lastUpdate)}</span>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
