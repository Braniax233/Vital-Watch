import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import WorkoutScreen from '../screens/WorkoutScreen';
import WorkoutDetailScreen from '../screens/WorkoutDetailScreen';

const Stack = createStackNavigator();

const WorkoutStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="WorkoutMain" component={WorkoutScreen} />
      <Stack.Screen name="WorkoutDetails" component={WorkoutDetailScreen} />
    </Stack.Navigator>
  );
};

export default WorkoutStackNavigator;
