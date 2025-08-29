import React, { useState, useCallback } from 'react';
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
  Modal,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Info content for each metric
const INFO_CONTENT = {
  bmi: {
    title: 'Body Mass Index (BMI)',
    content: 'BMI is a measure of body fat based on height and weight. It applies to adult men and women.\n\nCategories:\n• Underweight: < 18.5\n• Normal weight: 18.5-24.9\n• Overweight: 25-29.9\n• Obese: ≥ 30\n\nNote: BMI is a general indicator and may not be accurate for athletes, elderly, or pregnant women.',
  },
  ibw: {
    title: 'Ideal Body Weight (IBW)',
    content: 'IBW estimates a weight range that is considered healthy for your height. It uses the Devine formula:\n\nMen: 50kg + 2.3kg per inch over 5 feet\nWomen: 45.5kg + 2.3kg per inch over 5 feet\n\nThis is a guideline and may not apply to all body types or athletic builds.',
  },
  bmr: {
    title: 'Basal Metabolic Rate (BMR)',
    content: 'BMR is the number of calories your body burns while performing basic life-sustaining functions like breathing, circulation, and cell production.\n\nCalculated using the Mifflin-St Jeor Equation:\n\nMen: (10 × weight) + (6.25 × height) - (5 × age) + 5\nWomen: (10 × weight) + (6.25 × height) - (5 × age) - 161\n\nThis represents your minimum caloric needs at complete rest.',
  },
};

const CalculatorScreen = () => {
  // Form state
  const [formData, setFormData] = useState({
    gender: 'male', // default to male
    age: '',
    height: '',
    weight: '',
  });

  // Error state
  const [errors, setErrors] = useState({
    age: '',
    height: '',
    weight: '',
  });

  // Results state
  const [results, setResults] = useState({
    bmi: null,
    bmiCategory: '',
    ibw: null,
    bmr: null,
  });

  // Info modal state
  const [infoModal, setInfoModal] = useState({
    visible: false,
    content: null,
  });

  // Show info modal
  const showInfo = (type) => {
    setInfoModal({
      visible: true,
      content: INFO_CONTENT[type],
    });
  };

  // Hide info modal
  const hideInfo = () => {
    setInfoModal({
      visible: false,
      content: null,
    });
  };

  // Info Modal Component
  const InfoModal = () => (
    <Modal
      visible={infoModal.visible}
      transparent={true}
      animationType="fade"
      onRequestClose={hideInfo}
    >
      <TouchableOpacity 
        style={styles.modalOverlay} 
        activeOpacity={1} 
        onPress={hideInfo}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{infoModal.content?.title}</Text>
            <TouchableOpacity onPress={hideInfo}>
              <MaterialIcons name="close" size={24} color="#4A5568" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody}>
            <Text style={styles.modalText}>{infoModal.content?.content}</Text>
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  // Validation functions
  const validateInput = useCallback((name, value) => {
    if (!value) return `${name} is required`;
    if (isNaN(value)) return `${name} must be a number`;
    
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
    }
    return '';
  }, []);

  // Handle input changes
  const handleInputChange = useCallback((name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateInput(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [validateInput]);

  // Handle gender selection
  const handleGenderSelect = useCallback((gender) => {
    setFormData(prev => ({ ...prev, gender }));
  }, []);

  // Calculate BMI category
  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: '#3498db' };
    if (bmi < 25) return { category: 'Normal', color: '#2ecc71' };
    if (bmi < 30) return { category: 'Overweight', color: '#f1c40f' };
    return { category: 'Obese', color: '#e74c3c' };
  };

  // Calculate all metrics
  const calculateMetrics = useCallback(async () => {
    // Validate all inputs first
    const newErrors = {
      age: validateInput('age', formData.age),
      height: validateInput('height', formData.height),
      weight: validateInput('weight', formData.weight),
    };

    setErrors(newErrors);

    // Check if there are any errors
    if (Object.values(newErrors).some(error => error)) {
      return;
    }

    const height = parseFloat(formData.height) / 100; // Convert cm to m
    const weight = parseFloat(formData.weight);
    const age = parseFloat(formData.age);

    // Calculate BMI
    const bmi = weight / (height * height);

    // Calculate IBW (Devine formula)
    const baseHeight = (formData.height - 152.4); // cm over 5 feet
    const ibw = formData.gender === 'male'
      ? 50 + (2.3 * (baseHeight / 2.54))
      : 45.5 + (2.3 * (baseHeight / 2.54));

    // Calculate BMR (Mifflin-St Jeor Equation)
    const bmr = formData.gender === 'male'
      ? (10 * weight) + (6.25 * formData.height) - (5 * age) + 5
      : (10 * weight) + (6.25 * formData.height) - (5 * age) - 161;

    const results = {
      bmi: bmi,
      bmiCategory: getBMICategory(bmi),
      ibw: ibw,
      bmr: bmr,
    };
    
    setResults(results);

    // Save the calculator data for use in health reports
    try {
      await AsyncStorage.setItem('calculator_data', JSON.stringify({
        ...formData,
        ...results,
        timestamp: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error saving calculator data:', error);
    }
  }, [formData, validateInput]);

  const ResultCard = ({ title, value, unit, subtitle, color, infoType }) => (
    <View style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <Text style={styles.resultTitle}>{title}</Text>
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => showInfo(infoType)}
        >
          <MaterialIcons name="info-outline" size={20} color="#6200ee" />
        </TouchableOpacity>
      </View>
      <View style={styles.resultValueContainer}>
        <Text style={[styles.resultValue, color && { color }]}>
          {typeof value === 'number' ? value.toFixed(1) : '--'}
        </Text>
        {unit && <Text style={styles.resultUnit}>{unit}</Text>}
      </View>
      {subtitle && (
        <Text style={[styles.resultSubtitle, color && { color }]}>{subtitle}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#6200ee" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Health Calculator</Text>
        <Text style={styles.subtitle}>Calculate BMI, IBW, and BMR</Text>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Gender Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gender</Text>
          <View style={styles.genderButtons}>
            <TouchableOpacity
              style={[
                styles.genderButton,
                formData.gender === 'male' && styles.genderButtonActive
              ]}
              onPress={() => handleGenderSelect('male')}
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
              onPress={() => handleGenderSelect('female')}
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

        {/* Input Fields */}
        <View style={styles.section}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Age (years)</Text>
            <TextInput
              style={[styles.input, errors.age && styles.inputError]}
              value={formData.age}
              onChangeText={(value) => handleInputChange('age', value)}
              keyboardType="numeric"
              placeholder="Enter age"
              maxLength={3}
            />
            {errors.age ? <Text style={styles.errorText}>{errors.age}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Height (cm)</Text>
            <TextInput
              style={[styles.input, errors.height && styles.inputError]}
              value={formData.height}
              onChangeText={(value) => handleInputChange('height', value)}
              keyboardType="numeric"
              placeholder="Enter height"
              maxLength={3}
            />
            {errors.height ? <Text style={styles.errorText}>{errors.height}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Weight (kg)</Text>
            <TextInput
              style={[styles.input, errors.weight && styles.inputError]}
              value={formData.weight}
              onChangeText={(value) => handleInputChange('weight', value)}
              keyboardType="numeric"
              placeholder="Enter weight"
              maxLength={3}
            />
            {errors.weight ? <Text style={styles.errorText}>{errors.weight}</Text> : null}
          </View>
        </View>

        {/* Calculate Button */}
        <TouchableOpacity 
          style={styles.calculateButton}
          onPress={calculateMetrics}
        >
          <Text style={styles.calculateButtonText}>Calculate</Text>
        </TouchableOpacity>

        {/* Results Section */}
        <View style={styles.resultsContainer}>
          <ResultCard
            title="BMI (Body Mass Index)"
            value={results.bmi}
            unit="kg/m²"
            subtitle={results.bmiCategory?.category}
            color={results.bmiCategory?.color}
            infoType="bmi"
          />

          <ResultCard
            title="IBW (Ideal Body Weight)"
            value={results.ibw}
            unit="kg"
            infoType="ibw"
          />

          <ResultCard
            title="BMR (Basal Metabolic Rate)"
            value={results.bmr}
            unit="kcal/day"
            infoType="bmr"
          />
        </View>
      </ScrollView>

      {/* Info Modal */}
      <InfoModal />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 12,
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
  calculateButton: {
    backgroundColor: '#6200ee',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  calculateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    gap: 16,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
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
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  resultValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  resultValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2D3748',
  },
  resultUnit: {
    fontSize: 16,
    color: '#718096',
    fontWeight: '500',
  },
  resultSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoButton: {
    padding: 4,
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
    width: width - 40,
    maxHeight: '80%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
  },
  modalBody: {
    padding: 16,
    maxHeight: '80%',
  },
  modalText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4A5568',
  },
});

export default CalculatorScreen;
