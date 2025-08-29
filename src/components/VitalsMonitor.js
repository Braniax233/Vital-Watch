import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { HealthService } from '../services/HealthService';

// This component displays vitals. It can either simulate values (for demo)
// or accept external vitals passed from a parent component (e.g. backend data).
const VitalsMonitor = ({ onVitalsUpdate, simulate = true, vitals: externalVitals = null }) => {
  const [vitals, setVitals] = useState({
    spo2: null,
    heartRate: null,
    timestamp: null,
  });

  useEffect(() => {
    let interval;

    const startSimulation = () => {
      const monitorVitals = () => {
        const spo2 = Math.floor(Math.random() * (100 - 94) + 94);
        const heartRate = Math.floor(Math.random() * (100 - 55) + 55);

        const newVitals = {
          spo2,
          heartRate,
          timestamp: new Date().toISOString(),
        };

        setVitals(newVitals);

        // Save simulated data locally
        HealthService.saveVitalsData(newVitals);

        if (onVitalsUpdate) onVitalsUpdate(newVitals);
      };

      // Immediately produce a value and then start interval
      monitorVitals();
      interval = setInterval(monitorVitals, 5000);
    };

    // If simulation is enabled and there are no external vitals, simulate.
    if (simulate) {
      startSimulation();
    } else if (externalVitals) {
      // Use external (backend) vitals for display; do not save them again locally here.
      setVitals({
        spo2: externalVitals.spo2 ?? null,
        heartRate: externalVitals.heartRate ?? null,
        timestamp: externalVitals.timestamp ?? new Date().toISOString(),
      });
      if (onVitalsUpdate) onVitalsUpdate(externalVitals);
    } else {
      // No simulation and no external vitals: clear displayed vitals
      setVitals({ spo2: null, heartRate: null, timestamp: null });
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [simulate, externalVitals, onVitalsUpdate]);

  return (
    <View style={styles.container}>
      <View style={styles.vitalCard}>
        <Text style={styles.label}>SpO₂</Text>
        <Text style={[
          styles.value,
          (vitals.spo2 !== null && vitals.spo2 >= 95) ? styles.normalValue : styles.warningValue
        ]}>
          {vitals.spo2 !== null ? `${vitals.spo2}%` : '—'}
        </Text>
        <Text style={styles.rangeText}>Normal: 95-100%</Text>
      </View>

      <View style={styles.vitalCard}>
        <Text style={styles.label}>Heart Rate</Text>
        <Text style={[
          styles.value,
          (vitals.heartRate !== null && vitals.heartRate >= 60 && vitals.heartRate <= 100)
            ? styles.normalValue
            : styles.warningValue
        ]}>
          {vitals.heartRate !== null ? `${vitals.heartRate} BPM` : '—'}
        </Text>
        <Text style={styles.rangeText}>Normal: 60-100 BPM</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  vitalCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  label: {
    fontSize: 14,
    color: '#4A5568',
    marginBottom: 4,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  normalValue: {
    color: '#2ecc71',
  },
  warningValue: {
    color: '#e74c3c',
  },
  rangeText: {
    fontSize: 12,
    color: '#718096',
  },
});

export default VitalsMonitor;
