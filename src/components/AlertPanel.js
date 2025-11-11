import React from 'react';
import { formatDate } from '../utils/dataProcessor';

const AlertPanel = ({ alerts }) => {
  const getSeverityColor = (severity) => {
    const colors = {
      high: '#F44336',
      medium: '#FF9800',
      low: '#4CAF50'
    };
    return colors[severity] || colors.medium;
  };

  const getSeverityIcon = (severity) => {
    const icons = {
      high: '⚠',
      medium: '⚡',
      low: 'ℹ'
    };
    return icons[severity] || icons.medium;
  };

  return (
    <div className="alert-panel">
      <div className="panel-header">
        <h3>Active Alerts</h3>
        <span className="alert-count">{alerts.length}</span>
      </div>
      
      <div className="alerts-list">
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <p>✓ No active alerts</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div 
              key={alert.id} 
              className="alert-item"
              style={{ borderLeftColor: getSeverityColor(alert.severity) }}
            >
              <div className="alert-icon" style={{ color: getSeverityColor(alert.severity) }}>
                {getSeverityIcon(alert.severity)}
              </div>
              <div className="alert-content">
                <div className="alert-message">{alert.message}</div>
                <div className="alert-meta">
                  <span className="alert-vehicle">{alert.vehicleId}</span>
                  <span className="alert-time">{formatDate(alert.timestamp)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertPanel;
