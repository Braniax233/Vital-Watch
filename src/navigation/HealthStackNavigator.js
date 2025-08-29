import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HealthReportScreen from '../screens/HealthReportScreen';

const Stack = createStackNavigator();

const HealthStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HealthReport" component={HealthReportScreen} />
    </Stack.Navigator>
  );
};

export default HealthStackNavigator;
