import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import WorkoutScreen from '../screens/WorkoutScreen';
import WorkoutDetailScreen from '../screens/WorkoutDetailScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Workouts" component={WorkoutScreen} />
      <Stack.Screen name="WorkoutDetails" component={WorkoutDetailScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
