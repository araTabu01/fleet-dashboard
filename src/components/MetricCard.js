import React from 'react';

const MetricCard = ({ title, value, icon, color }) => {
  return (
    <div className="metric-card" style={{ borderTopColor: color }}>
      <div className="metric-icon" style={{ color }}>
        {icon}
      </div>
      <div className="metric-content">
        <h3 className="metric-title">{title}</h3>
        <p className="metric-value">{value}</p>
      </div>
    </div>
  );
};

export default MetricCard;
