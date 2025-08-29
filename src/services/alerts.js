import { Platform } from 'react-native';

// Default threshold values
export const defaultThresholds = {
  heartRate: {
    min: 60,
    max: 100,
  },
  spo2: {
    min: 95,
    max: 100,
  },
};

export const checkVitalThresholds = (vitals, thresholds = defaultThresholds) => {
  const alerts = [];
  
  if (vitals.heartRate < thresholds.heartRate.min) {
    alerts.push({
      type: 'heartRate',
      severity: 'warning',
      message: `Heart rate is low (${vitals.heartRate} bpm)`
    });
  } else if (vitals.heartRate > thresholds.heartRate.max) {
    alerts.push({
      type: 'heartRate',
      severity: 'warning',
      message: `Heart rate is high (${vitals.heartRate} bpm)`
    });
  }

  if (vitals.spo2 < thresholds.spo2.min) {
    alerts.push({
      type: 'spo2',
      severity: 'warning',
      message: `SpO2 is low (${vitals.spo2}%)`
    });
  }

  return alerts;
};
