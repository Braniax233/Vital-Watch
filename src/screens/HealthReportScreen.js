import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import VitalsMonitor from '../components/VitalsMonitor';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import * as FileSystem from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { HealthService } from '../services/HealthService';
import { fetchLatestVitals } from '../services/api';

const HEALTH_RANGES = {
  bmi: {
    underweight: { min: 0, max: 18.4, label: 'Underweight', color: '#3498db' },
    normal: { min: 18.5, max: 24.9, label: 'Normal', color: '#2ecc71' },
    overweight: { min: 25, max: 29.9, label: 'Overweight', color: '#f1c40f' },
    obese: { min: 30, max: Infinity, label: 'Obese', color: '#e74c3c' },
  },
  spo2: { min: 95, max: 100 },
  hbm: { min: 60, max: 100 },
};

const HealthReportScreen = () => {
  // Form state
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    gender: 'male',
    age: '',
    height: '',
    weight: '',
    spo2: '',
    hbm: '',
    doctorEmail: '',
  });
  
  // Refresh state
  const [refreshing, setRefreshing] = useState(false);

  // Error state
  const [errors, setErrors] = useState({});
  
  // Results state
  const [results, setResults] = useState({
    ibw: null,
    bmi: null,
    bmiCategory: null,
    bmr: null,
    timestamp: null,
  });

  // Backend vitals state
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Email modal state
  const [emailModalVisible, setEmailModalVisible] = useState(false);

  // Validation functions
  const validateInput = useCallback((name, value) => {
    if (!value && name !== 'patientId') return `${name} is required`;
    if (isNaN(value) && ['age', 'height', 'weight', 'spo2', 'hbm'].includes(name)) {
      return `${name} must be a number`;
    }
    
    const numValue = parseFloat(value);
    switch (name) {
      case 'age':
        if (numValue < 15 || numValue > 120) return 'Age must be between 15 and 120';
        break;
      case 'height':
        if (numValue < 100 || numValue > 250) return 'Height must be between 100 and 250 cm';
        break;
      case 'weight':
        if (numValue < 30 || numValue > 300) return 'Weight must be between 30 and 300 kg';
        break;
      case 'spo2':
        if (numValue < 0 || numValue > 100) return 'SpO₂ must be between 0 and 100%';
        break;
      case 'hbm':
        if (numValue < 40 || numValue > 220) return 'Heart rate must be between 40 and 220 bpm';
        break;
      case 'doctorEmail':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Please enter a valid email address';
        }
        break;
    }
    return '';
  }, []);

  // Handle input changes
  const handleInputChange = useCallback((name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateInput(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [validateInput]);

  // Handle vitals update
  const handleVitalsUpdate = useCallback((vitals) => {
    if (!vitals) return;
    setFormData(prev => ({
      ...prev,
      spo2: vitals.spo2 != null ? vitals.spo2.toString() : '',
      hbm: vitals.heartRate != null ? vitals.heartRate.toString() : '',
    }));
  }, []);

  // Load latest vitals and calculator data
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Fetch vitals from backend API
      const vitalsData = await fetchLatestVitals();
      if (vitalsData && vitalsData.length > 0) {
        const latestVital = vitalsData[vitalsData.length - 1];
        setVitals(vitalsData);
        setFormData(prev => ({
          ...prev,
          spo2: latestVital.spo2?.toString() || '',
          hbm: latestVital.heartRate?.toString() || '',
        }));
      }

      // Get calculator data from storage
      const savedData = await HealthService.getHealthData();
      if (savedData) {
        setFormData(prev => ({
          ...prev,
          age: savedData.age?.toString() || '',
          height: savedData.height?.toString() || '',
          weight: savedData.weight?.toString() || '',
          gender: savedData.gender || 'male',
        }));
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert(
        'Error',
        'Failed to fetch vital signs data. Please try again later.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false); // Reset refreshing state after load completes
    }
  };

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, []); // Empty dependency array since loadData is now stable

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []); // Empty dependency array to only run on mount

  // Calculate health metrics
  const calculateMetrics = useCallback(async () => {
    // Validate all required inputs
    const newErrors = {};
    ['patientName', 'gender', 'age', 'height', 'weight'].forEach(field => {
      const error = validateInput(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    const height = parseFloat(formData.height) / 100; // Convert to meters
    const weight = parseFloat(formData.weight);
    const age = parseFloat(formData.age);

    // Calculate BMI
    const bmi = weight / (height * height);
    const bmiCategory = Object.entries(HEALTH_RANGES.bmi).find(
      ([_, range]) => bmi >= range.min && bmi <= range.max
    )?.[1] || HEALTH_RANGES.bmi.obese;

    // Calculate IBW (Devine formula)
    const baseHeight = (formData.height - 152.4); // cm over 5 feet
    const ibw = formData.gender === 'male'
      ? 50 + (2.3 * (baseHeight / 2.54))
      : 45.5 + (2.3 * (baseHeight / 2.54));

    // Calculate BMR (Mifflin-St Jeor Equation)
    const bmr = formData.gender === 'male'
      ? (10 * weight) + (6.25 * formData.height) - (5 * age) + 5
      : (10 * weight) + (6.25 * formData.height) - (5 * age) - 161;

    const newResults = {
      ibw,
      bmi,
      bmiCategory,
      bmr,
      timestamp: new Date().toISOString(),
    };

    setResults(newResults);

    // Save report to storage
    const success = await HealthService.saveHealthReport({
      ...formData,
      ...newResults,
      timestamp: new Date().toISOString(),
    });

    if (success) {
      Alert.alert(
        'Success',
        'Health report has been saved successfully.',
        [{ text: 'OK' }]
      );
    }
  }, [formData, validateInput]);

  // Generate HTML report
  const generateReportHtml = useCallback(() => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Health Report</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .patient-info { margin-bottom: 30px; }
            .results-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .results-table th, .results-table td { 
              border: 1px solid #ddd; 
              padding: 12px; 
              text-align: left; 
            }
            .results-table th { background-color: #f5f5f5; }
            .footer { text-align: center; margin-top: 50px; color: #666; }
            .category { font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Health Report</h1>
              <p>Generated on: ${new Date().toLocaleString()}</p>
            </div>
            
            <div class="patient-info">
              <h2>Patient Information</h2>
              <p>Name: ${formData.patientName}</p>
              <p>Patient ID: ${formData.patientId || 'Not provided'}</p>
              <p>Gender: ${formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1)}</p>
              <p>Age: ${formData.age} years</p>
              <p>Height: ${formData.height} cm</p>
              <p>Weight: ${formData.weight} kg</p>
            </div>

            <table class="results-table">
              <tr>
                <th>Metric</th>
                <th>Value</th>
                <th>Normal Range</th>
                <th>Status</th>
              </tr>
              <tr>
                <td>BMI (Body Mass Index)</td>
                <td>${results.bmi?.toFixed(1)} kg/m²</td>
                <td>18.5 - 24.9</td>
                <td class="category" style="color: ${results.bmiCategory?.color}">
                  ${results.bmiCategory?.label}
                </td>
              </tr>
              <tr>
                <td>IBW (Ideal Body Weight)</td>
                <td>${results.ibw?.toFixed(1)} kg</td>
                <td>±10% of ${results.ibw?.toFixed(1)} kg</td>
                <td>Reference Value</td>
              </tr>
              <tr>
                <td>BMR (Basal Metabolic Rate)</td>
                <td>${results.bmr?.toFixed(0)} kcal/day</td>
                <td>Individual Varies</td>
                <td>Base Caloric Need</td>
              </tr>
              <tr>
                <td>SpO₂ (Blood Oxygen)</td>
                <td>${formData.spo2 ? formData.spo2 + ' %' : 'Not Available'}</td>
                <td>95 - 100%</td>
                <td>${formData.spo2 ? (parseFloat(formData.spo2) >= 95 ? 'Normal' : 'Below Normal') : 'Not Available — no recent reading'}</td>
              </tr>
              <tr>
                <td>Heart Rate (BPM)</td>
                <td>${formData.hbm ? formData.hbm + ' bpm' : 'Not Available'}</td>
                <td>60 - 100 bpm</td>
                <td>${formData.hbm ? (parseFloat(formData.hbm) >= 60 && parseFloat(formData.hbm) <= 100 ? 'Normal' : 'Out of Range') : 'Not Available — no recent reading'}</td>
              </tr>
            </table>

            <div class="footer">
              <p>Generated by VitalWatch Health System</p>
              <p>This report is for informational purposes only and should be reviewed by a healthcare professional.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }, [formData, results]);

  // Save results to backend
  const saveResultsToBackend = async (results) => {
    try {
      // Implement backend save logic here
      console.log('Saving to backend:', results);
    } catch (error) {
      console.error('Error saving results:', error);
      Alert.alert('Error', 'Failed to save results to the server');
    }
  };

  // Export PDF
  const exportPDF = useCallback(async () => {
    try {
      const { uri } = await Print.printToFileAsync({
        html: generateReportHtml(),
      });
      
      if (Platform.OS === 'ios') {
        await Sharing.shareAsync(uri);
      } else {
        const pdfName = `health_report_${new Date().toISOString().split('T')[0]}.pdf`;
        const pdfPath = `${FileSystem.documentDirectory}${pdfName}`;
        await FileSystem.moveAsync({
          from: uri,
          to: pdfPath,
        });
        await Sharing.shareAsync(pdfPath);
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF report');
    }
  }, [generateReportHtml]);

  // Send email with PDF
  const sendEmail = useCallback(async () => {
    try {
      if (!formData.doctorEmail) {
        Alert.alert('Error', 'Please enter doctor\'s email address');
        return;
      }

      const { uri } = await Print.printToFileAsync({
        html: generateReportHtml(),
      });

      const available = await MailComposer.isAvailableAsync();
      if (!available) {
        Alert.alert('Error', 'Email is not available on this device');
        return;
      }

      // Save the report first
      await HealthService.saveHealthReport({
        ...formData,
        ...results,
        timestamp: new Date().toISOString(),
        sentTo: formData.doctorEmail,
      });

      Alert.alert(
        'Confirm Send',
        `Are you sure you want to send this health report to ${formData.doctorEmail}?`,
        [
          { 
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Send',
            onPress: async () => {
              try {
                await MailComposer.composeAsync({
                  recipients: [formData.doctorEmail],
                  subject: `Health Report for ${formData.patientName}`,
                  body: 'Please find attached the health report generated by VitalWatch Health System.',
                  attachments: [uri],
                });
                Alert.alert('Success', 'Report has been sent successfully');
              } catch (error) {
                console.error('Error sending email:', error);
                Alert.alert('Error', 'Failed to send email');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error preparing email:', error);
      Alert.alert('Error', 'Failed to prepare email');
    }
  }, [formData, generateReportHtml, results]);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#6200ee" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Health Report</Text>
        <Text style={styles.subtitle}>Enter patient details and health metrics</Text>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6200ee']}
            tintColor="#6200ee"
          />
        }
      >
        {/* Patient Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={[styles.input, errors.patientName && styles.inputError]}
              value={formData.patientName}
              onChangeText={(value) => handleInputChange('patientName', value)}
              placeholder="Enter patient name"
            />
            {errors.patientName && (
              <Text style={styles.errorText}>{errors.patientName}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Patient ID (Optional)</Text>
            <TextInput
              style={styles.input}
              value={formData.patientId}
              onChangeText={(value) => handleInputChange('patientId', value)}
              placeholder="Enter patient ID"
            />
          </View>

          {/* Gender Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Gender *</Text>
            <View style={styles.genderButtons}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'male' && styles.genderButtonActive
                ]}
                onPress={() => handleInputChange('gender', 'male')}
              >
                <MaterialIcons 
                  name="male" 
                  size={24} 
                  color={formData.gender === 'male' ? '#FFFFFF' : '#6200ee'} 
                />
                <Text style={[
                  styles.genderButtonText,
                  formData.gender === 'male' && styles.genderButtonTextActive
                ]}>Male</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'female' && styles.genderButtonActive
                ]}
                onPress={() => handleInputChange('gender', 'female')}
              >
                <MaterialIcons 
                  name="female" 
                  size={24} 
                  color={formData.gender === 'female' ? '#FFFFFF' : '#6200ee'} 
                />
                <Text style={[
                  styles.genderButtonText,
                  formData.gender === 'female' && styles.genderButtonTextActive
                ]}>Female</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Basic Measurements */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Age (years) *</Text>
            <TextInput
              style={[styles.input, errors.age && styles.inputError]}
              value={formData.age}
              onChangeText={(value) => handleInputChange('age', value)}
              keyboardType="numeric"
              placeholder="Enter age"
              maxLength={3}
            />
            {errors.age && (
              <Text style={styles.errorText}>{errors.age}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Height (cm) *</Text>
            <TextInput
              style={[styles.input, errors.height && styles.inputError]}
              value={formData.height}
              onChangeText={(value) => handleInputChange('height', value)}
              keyboardType="numeric"
              placeholder="Enter height"
              maxLength={3}
            />
            {errors.height && (
              <Text style={styles.errorText}>{errors.height}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Weight (kg) *</Text>
            <TextInput
              style={[styles.input, errors.weight && styles.inputError]}
              value={formData.weight}
              onChangeText={(value) => handleInputChange('weight', value)}
              keyboardType="numeric"
              placeholder="Enter weight"
              maxLength={3}
            />
            {errors.weight && (
              <Text style={styles.errorText}>{errors.weight}</Text>
            )}
          </View>
        </View>

        {/* Vital Signs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vital Signs Monitor</Text>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6200ee" />
              <Text style={styles.loadingText}>Loading vital signs...</Text>
            </View>
          ) : (
            <>
                  {/* Pass backend latest vitals to the monitor when available and disable simulation */}
                  <VitalsMonitor
                    onVitalsUpdate={handleVitalsUpdate}
                    simulate={vitals.length === 0}
                    vitals={vitals.length > 0 ? {
                      heartRate: vitals[vitals.length - 1].heartRate,
                      spo2: vitals[vitals.length - 1].spo2
                    } : null}
                  />
              
              <View style={[styles.inputGroup, { marginTop: 16 }]}>
                <Text style={styles.inputLabel}>Current SpO₂ (%)</Text>
                {formData.spo2 ? (
                  <TextInput
                    style={[
                      styles.input,
                      errors.spo2 && styles.inputError,
                      parseFloat(formData.spo2) < 95 && styles.warningInput
                    ]}
                    value={formData.spo2}
                    keyboardType="numeric"
                    placeholder="Auto-updating from monitor"
                    maxLength={3}
                    editable={false}
                  />
                ) : (
                  <Text style={styles.noDataText}>
                    Not Available - Waiting for sensor data
                  </Text>
                )}
                {errors.spo2 && (
                  <Text style={styles.errorText}>{errors.spo2}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Current Heart Rate (BPM)</Text>
                {formData.hbm ? (
                  <TextInput
                    style={[
                      styles.input,
                      errors.hbm && styles.inputError,
                      (parseFloat(formData.hbm) < 60 || parseFloat(formData.hbm) > 100) && styles.warningInput
                    ]}
                    value={formData.hbm}
                    keyboardType="numeric"
                    placeholder="Auto-updating from monitor"
                    maxLength={3}
                    editable={false}
                  />
                ) : (
                  <Text style={styles.noDataText}>
                    Not Available - Waiting for sensor data
                  </Text>
                )}
                {errors.hbm && (
                  <Text style={styles.errorText}>{errors.hbm}</Text>
                )}
              </View>
            </>
          )}
        </View>

        {/* Actions Section */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.calculateButton}
            onPress={calculateMetrics}
          >
            <Text style={styles.calculateButtonText}>Generate Report</Text>
          </TouchableOpacity>

          {results.bmi && (
            <View style={styles.exportActions}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.downloadButton]}
                onPress={exportPDF}
              >
                <MaterialIcons name="download" size={24} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Download PDF</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.emailButton]}
                onPress={() => setEmailModalVisible(true)}
              >
                <MaterialIcons name="email" size={24} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Send to Doctor</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Results Display */}
        {results.bmi && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Results</Text>

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>BMI (Body Mass Index)</Text>
              <Text style={[styles.resultValue, { color: results.bmiCategory.color }]}>
                {results.bmi.toFixed(1)} kg/m²
              </Text>
              <Text style={[styles.resultCategory, { color: results.bmiCategory.color }]}>
                {results.bmiCategory.label}
              </Text>
            </View>

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>IBW (Ideal Body Weight)</Text>
              <Text style={styles.resultValue}>{results.ibw.toFixed(1)} kg</Text>
              <Text style={styles.resultNote}>
                Healthy weight range: {(results.ibw * 0.9).toFixed(1)} - {(results.ibw * 1.1).toFixed(1)} kg
              </Text>
            </View>

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>BMR (Basal Metabolic Rate)</Text>
              <Text style={styles.resultValue}>{results.bmr.toFixed(0)} kcal/day</Text>
              <Text style={styles.resultNote}>Base caloric needs for maintaining basic life functions</Text>
            </View>

            {formData.spo2 && (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>SpO₂ (Blood Oxygen)</Text>
                <Text style={[
                  styles.resultValue,
                  { color: parseFloat(formData.spo2) >= 95 ? '#2ecc71' : '#e74c3c' }
                ]}>
                  {formData.spo2}%
                </Text>
                <Text style={styles.resultNote}>Normal range: 95-100%</Text>
              </View>
            )}
            {formData.spo2 ? (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>SpO₂ (Blood Oxygen)</Text>
                <Text style={[
                  styles.resultValue,
                  { color: parseFloat(formData.spo2) >= 95 ? '#2ecc71' : '#e74c3c' }
                ]}>
                  {formData.spo2}%
                </Text>
                <Text style={styles.resultNote}>Normal range: 95-100%</Text>
              </View>
            ) : (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>SpO₂ (Blood Oxygen)</Text>
                <Text style={[styles.resultValue, { color: '#718096' }]}>Not Available</Text>
                <Text style={styles.resultNote}>No recent reading from backend or sensors</Text>
              </View>
            )}

            {formData.hbm ? (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Heart Rate</Text>
                <Text style={[
                  styles.resultValue,
                  { color: parseFloat(formData.hbm) >= 60 && parseFloat(formData.hbm) <= 100 ? '#2ecc71' : '#e74c3c' }
                ]}>
                  {formData.hbm} BPM
                </Text>
                <Text style={styles.resultNote}>Normal range: 60-100 BPM</Text>
              </View>
            ) : (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Heart Rate</Text>
                <Text style={[styles.resultValue, { color: '#718096' }]}>Not Available</Text>
                <Text style={styles.resultNote}>No recent reading from backend or sensors</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Email Modal */}
      <Modal
        visible={emailModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEmailModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setEmailModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Send Report to Doctor</Text>
            
            <TextInput
              style={[styles.input, errors.doctorEmail && styles.inputError]}
              value={formData.doctorEmail}
              onChangeText={(value) => handleInputChange('doctorEmail', value)}
              placeholder="Enter doctor's email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.doctorEmail && (
              <Text style={styles.errorText}>{errors.doctorEmail}</Text>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEmailModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.sendButton]}
                onPress={() => {
                  if (!errors.doctorEmail && formData.doctorEmail) {
                    setEmailModalVisible(false);
                    sendEmail();
                  }
                }}
              >
                <Text style={styles.sendButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#4A5568',
    fontSize: 14,
  },
  noDataText: {
    color: '#718096',
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 8,
  },
  warningInput: {
    borderColor: '#e74c3c',
    backgroundColor: '#fef2f2',
  },
  header: {
    backgroundColor: '#6200ee',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E9D5FF',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 16,
    color: '#2D3748',
  },
  inputError: {
    borderColor: '#e74c3c',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 12,
    marginTop: 4,
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#6200ee',
    gap: 8,
  },
  genderButtonActive: {
    backgroundColor: '#6200ee',
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6200ee',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  actionsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  calculateButton: {
    backgroundColor: '#6200ee',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  exportActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  downloadButton: {
    backgroundColor: '#3182ce',
  },
  emailButton: {
    backgroundColor: '#38a169',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  resultsContainer: {
    gap: 16,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 8,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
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
  resultLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  resultCategory: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultNote: {
    fontSize: 14,
    color: '#718096',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A202C',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#EDF2F7',
  },
  sendButton: {
    backgroundColor: '#6200ee',
  },
  cancelButtonText: {
    color: '#4A5568',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HealthReportScreen;
