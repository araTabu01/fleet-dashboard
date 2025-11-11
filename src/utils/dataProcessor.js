// src/utils/dataProcessor.js

export const processFleetData = (tripDataFiles) => {
  const vehicles = {};
  const alerts = [];

  tripDataFiles.forEach((tripData, index) => {
    const tripEvents = Array.isArray(tripData) ? tripData : [];
    
    // Get trip info from first event
    const tripStartEvent = tripEvents.find(e => e.event_type === 'trip_started');
    const locationPings = tripEvents.filter(e => e.event_type === 'location_ping');
    const cancelledEvent = tripEvents.find(e => e.event_type === 'trip_cancelled');
    const completedEvent = tripEvents.find(e => e.event_type === 'trip_completed');
    
    if (!tripStartEvent || !locationPings || locationPings.length === 0) return;

    const vehicleId = tripStartEvent.vehicle_id;
    const latestPing = locationPings[locationPings.length - 1] || tripStartEvent;
    
    // Calculate metrics
    const totalDistance = latestPing.distance_travelled_km || 0;
    const currentSpeed = latestPing.movement?.speed_kmh || 0;
    const batteryLevel = latestPing.device?.battery_level || 100;
    const plannedDistance = tripStartEvent.planned_distance_km || 100;
    const progressPercentage = (totalDistance / plannedDistance) * 100;
    const fuelLevel = Math.min(100, progressPercentage);
    
    // Determine status - look at ACTUAL movement data
    let status = 'idle';
    
    if (cancelledEvent) {
      status = 'cancelled';
    } else if (completedEvent) {
      status = 'completed';
    } else if (latestPing.movement?.moving === true && currentSpeed > 0) {
      // Vehicle is currently moving
      status = 'active';
    } else if (totalDistance > 0 && !cancelledEvent && !completedEvent) {
      // Vehicle has traveled distance, not cancelled, not completed = ACTIVE TRIP
      status = 'active';
    } else {
      status = 'idle';
    }
    
    // Get all coordinates for route
    const route = locationPings
      .filter(ping => ping.location && ping.location.lat && ping.location.lng)
      .map(ping => ({
        lat: ping.location.lat,
        lng: ping.location.lng,
        timestamp: ping.timestamp
      }));
    
    // Generate alerts
    if (currentSpeed > 100) {
      alerts.push({
        id: `alert_${vehicleId}_speed`,
        vehicleId,
        type: 'speed',
        severity: 'high',
        message: `Speed violation: ${currentSpeed.toFixed(1)} km/h`,
        timestamp: latestPing.timestamp
      });
    }
    
    if (batteryLevel < 20) {
      alerts.push({
        id: `alert_${vehicleId}_battery`,
        vehicleId,
        type: 'battery',
        severity: 'medium',
        message: `Low battery: ${batteryLevel.toFixed(1)}%`,
        timestamp: latestPing.timestamp
      });
    }
    
    if (cancelledEvent) {
      alerts.push({
        id: `alert_${vehicleId}_cancelled`,
        vehicleId,
        type: 'cancelled',
        severity: 'high',
        message: `Trip cancelled: ${cancelledEvent.cancellation_reason || 'Unknown reason'}`,
        timestamp: cancelledEvent.timestamp
      });
    }

    vehicles[vehicleId] = {
      id: vehicleId,
      name: `Vehicle ${vehicleId.replace('VH_', '')}`,
      status,
      location: {
        lat: latestPing.location?.lat || 0,
        lng: latestPing.location?.lng || 0
      },
      route,
      speed: currentSpeed,
      battery: batteryLevel,
      fuel: Math.max(0, fuelLevel),
      distance: totalDistance,
      plannedDistance: plannedDistance,
      tripId: tripStartEvent.trip_id,
      startTime: tripStartEvent.timestamp,
      lastUpdate: latestPing.timestamp,
      signalQuality: latestPing.signal_quality || 'good',
      heading: latestPing.movement?.heading_degrees || 0,
      moving: latestPing.movement?.moving || false
    };
  });

  return {
    vehicles: Object.values(vehicles),
    alerts: alerts.slice(0, 10)
  };
};

export const getFleetMetrics = (vehicles) => {
  const total = vehicles.length;
  const active = vehicles.filter(v => v.status === 'active').length;
  const idle = vehicles.filter(v => v.status === 'idle').length;
  const cancelled = vehicles.filter(v => v.status === 'cancelled').length;
  const completed = vehicles.filter(v => v.status === 'completed').length;
  const avgSpeed = vehicles.length > 0 
    ? vehicles.reduce((sum, v) => sum + v.speed, 0) / vehicles.length 
    : 0;
  const totalDistance = vehicles.reduce((sum, v) => sum + v.distance, 0);

  return {
    total,
    active,
    idle,
    cancelled,
    completed,
    avgSpeed,
    totalDistance
  };
};

export const formatTime = (timestamp) => {
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (e) {
    return 'N/A';
  }
};

export const formatDate = (timestamp) => {
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return 'N/A';
  }
};

export const getStatusColor = (status) => {
  const colors = {
    active: '#4CAF50',
    idle: '#FF9800',
    cancelled: '#F44336',
    completed: '#2196F3'
  };
  return colors[status] || '#999999';
};

export const getStatusIcon = (status) => {
  const icons = {
    active: '✓',
    idle: '⏸',
    cancelled: '✕',
    completed: '✓'
  };
  return icons[status] || '?';
};
