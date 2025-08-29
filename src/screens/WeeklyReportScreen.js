import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const WeeklyReportScreen = ({ route }) => {
  // Provide default data if none is passed
  const defaultData = [
    { day: 'Mon', heartRate: 75, spo2: 98 },
    { day: 'Tue', heartRate: 72, spo2: 97 },
    { day: 'Wed', heartRate: 78, spo2: 98 },
    { day: 'Thu', heartRate: 70, spo2: 99 },
    { day: 'Fri', heartRate: 76, spo2: 98 },
    { day: 'Sat', heartRate: 73, spo2: 97 },
    { day: 'Sun', heartRate: 71, spo2: 98 },
  ];
  
  const weeklyData = route.params?.weeklyData || defaultData;

  const calculateAverages = (data) => {
    const sum = data.reduce((acc, curr) => ({
      heartRate: acc.heartRate + curr.heartRate,
      spo2: acc.spo2 + curr.spo2,
    }), { heartRate: 0, spo2: 0 });

    return {
      heartRate: Math.round(sum.heartRate / data.length),
      spo2: Math.round(sum.spo2 / data.length),
    };
  };

  const getMinMax = (data) => {
    return data.reduce((acc, curr) => ({
      heartRate: {
        min: Math.min(acc.heartRate.min, curr.heartRate),
        max: Math.max(acc.heartRate.max, curr.heartRate),
      },
      spo2: {
        min: Math.min(acc.spo2.min, curr.spo2),
        max: Math.max(acc.spo2.max, curr.spo2),
      },
    }), {
      heartRate: { min: Infinity, max: -Infinity },
      spo2: { min: Infinity, max: -Infinity },
    });
  };

  const averages = calculateAverages(weeklyData);
  const minMax = getMinMax(weeklyData);

  const heartRateData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: weeklyData.map(d => d.heartRate),
    }],
  };

  const spo2Data = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: weeklyData.map(d => d.spo2),
    }],
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Health Report</Text>
        <Text style={styles.subtitle}>
          {new Date().toLocaleDateString()} - Weekly Summary
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Heart Rate Summary</Text>
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Average</Text>
            <Text style={styles.statValue}>{averages.heartRate} BPM</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Range</Text>
            <Text style={styles.statValue}>
              {minMax.heartRate.min} - {minMax.heartRate.max} BPM
            </Text>
          </View>
        </View>
        <LineChart
          data={heartRateData}
          width={Dimensions.get('window').width - 40}
          height={200}
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 0, 0, ${opacity})`,
          }}
          style={styles.chart}
        />
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>SpO2 Summary</Text>
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Average</Text>
            <Text style={styles.statValue}>{averages.spo2}%</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Range</Text>
            <Text style={styles.statValue}>
              {minMax.spo2.min} - {minMax.spo2.max}%
            </Text>
          </View>
        </View>
        <LineChart
          data={spo2Data}
          width={Dimensions.get('window').width - 40}
          height={200}
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(0, 0, 255, ${opacity})`,
          }}
          style={styles.chart}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#6200ee',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.8,
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  chart: {
    marginVertical: 10,
    borderRadius: 10,
  },
});

export default WeeklyReportScreen;
