import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  HEALTH_REPORTS: 'health_reports',
  VITALS: 'vitals_data',
  CALCULATOR_DATA: 'calculator_data',
};

export const HealthService = {
  // Save health report
  saveHealthReport: async (reportData) => {
    try {
      const existingReports = await HealthService.getHealthReports();
      const newReports = [...existingReports, { ...reportData, id: Date.now() }];
      await AsyncStorage.setItem(STORAGE_KEYS.HEALTH_REPORTS, JSON.stringify(newReports));
      return true;
    } catch (error) {
      console.error('Error saving health report:', error);
      return false;
    }
  },

  // Get all health reports
  getHealthReports: async () => {
    try {
      const reports = await AsyncStorage.getItem(STORAGE_KEYS.HEALTH_REPORTS);
      return reports ? JSON.parse(reports) : [];
    } catch (error) {
      console.error('Error getting health reports:', error);
      return [];
    }
  },

  // Save vital signs data
  saveVitalsData: async (vitalsData) => {
    try {
      const existingData = await HealthService.getVitalsData();
      const newData = [...existingData, { ...vitalsData, timestamp: new Date().toISOString() }];
      await AsyncStorage.setItem(STORAGE_KEYS.VITALS, JSON.stringify(newData));
      return true;
    } catch (error) {
      console.error('Error saving vitals data:', error);
      return false;
    }
  },

  // Get vital signs data
  getVitalsData: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.VITALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting vitals data:', error);
      return [];
    }
  },

  // Get calculator data (age, height, weight, gender)
  getHealthData: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CALCULATOR_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting vitals data:', error);
      return [];
    }
  },

  // Get latest vital signs
  getLatestVitals: async () => {
    try {
      const vitalsData = await HealthService.getVitalsData();
      return vitalsData.length > 0 ? vitalsData[vitalsData.length - 1] : null;
    } catch (error) {
      console.error('Error getting latest vitals:', error);
      return null;
    }
  },

  // Delete a health report
  deleteHealthReport: async (reportId) => {
    try {
      const reports = await HealthService.getHealthReports();
      const updatedReports = reports.filter(report => report.id !== reportId);
      await AsyncStorage.setItem(STORAGE_KEYS.HEALTH_REPORTS, JSON.stringify(updatedReports));
      return true;
    } catch (error) {
      console.error('Error deleting health report:', error);
      return false;
    }
  },
};
