import React, { useState, useEffect } from 'react';
import Map from './Map';
import VehicleCard from './VehicleCard';
import MetricCard from './MetricCard';
import AlertPanel from './AlertPanel';
import Sidebar from './Sidebar';
import { processFleetData, getFleetMetrics } from '../utils/dataProcessor';

// Import all trip data files
import trip1Data from '../data/trip_1_cross_country.json';
import trip2Data from '../data/trip_2_urban_dense.json';
import trip3Data from '../data/trip_3_mountain_cancelled.json';
import trip4Data from '../data/trip_4_southern_technical.json';
import trip5Data from '../data/trip_5_regional_logistics.json';

const Dashboard = () => {
  const [fleetData, setFleetData] = useState({ vehicles: [], alerts: [] });
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // Process all trip data files
    const tripDataFiles = [trip1Data, trip2Data, trip3Data, trip4Data, trip5Data];
    const processedData = processFleetData(tripDataFiles);
    setFleetData(processedData);
    
    // Calculate metrics
    const calculatedMetrics = getFleetMetrics(processedData.vehicles);
    setMetrics(calculatedMetrics);
    
    // Select first vehicle by default
    if (processedData.vehicles.length > 0) {
      setSelectedVehicle(processedData.vehicles[0]);
    }
  }, []);

  const handleVehicleSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
  };

  if (!metrics) {
    return <div className="loading">Loading fleet data...</div>;
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <button 
            className="menu-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle sidebar"
          >
            ☰
          </button>
          <h1>Fleet Tracking Dashboard</h1>
        </div>
        <div className="header-right">
          <span className="last-update">
            Last updated: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          vehicles={fleetData.vehicles}
          selectedVehicle={selectedVehicle}
          onVehicleSelect={handleVehicleSelect}
        />

        {/* Main Content */}
        <main className={`main-content ${sidebarOpen ? '' : 'full-width'}`}>
          {/* Metrics Row */}
          <div className="metrics-row">
            <MetricCard
              title="Total Vehicles"
              value={metrics.total}
              icon="🚚"
              color="#4CAF50"
            />
            <MetricCard
              title="Active"
              value={metrics.active}
              icon="✓"
              color="#2196F3"
            />
            <MetricCard
              title="Idle"
              value={metrics.idle}
              icon="⏸"
              color="#FF9800"
            />
            <MetricCard
              title="Avg Speed"
              value={`${metrics.avgSpeed.toFixed(1)} km/h`}
              icon="⚡"
              color="#9C27B0"
            />
          </div>

          {/* Map and Vehicle Details */}
          <div className="content-grid">
            <div className="map-container">
              <Map 
                vehicles={fleetData.vehicles}
                selectedVehicle={selectedVehicle}
                onVehicleSelect={handleVehicleSelect}
              />
            </div>

            <div className="right-panel">
              {selectedVehicle && (
                <VehicleCard vehicle={selectedVehicle} />
              )}
              <AlertPanel alerts={fleetData.alerts} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
