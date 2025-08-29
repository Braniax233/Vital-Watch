import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import DashboardScreen from '../screens/DashboardScreen';
import FitnessTipsScreen from '../screens/FitnessTipsScreen';
import HealthStackNavigator from './HealthStackNavigator';
import CalculatorScreen from '../screens/CalculatorScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Health') {
            iconName = focused ? 'medical' : 'medical-outline';
          } else if (route.name === 'Calculator') {
            iconName = focused ? 'calculator' : 'calculator-outline';
          } else if (route.name === 'Tips') {
            iconName = focused ? 'bulb' : 'bulb-outline';
          } else if (route.name === 'Emergency') {
            iconName = focused ? 'alert-circle' : 'alert-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />

      <Tab.Screen 
        name="Health" 
        component={HealthStackNavigator}
        options={{
          tabBarLabel: 'Health',
        }}
      />

      <Tab.Screen 
        name="Calculator" 
        component={CalculatorScreen}
        options={{
          tabBarLabel: 'Calculator',
        }}
      />

      <Tab.Screen 
        name="Tips" 
        component={FitnessTipsScreen}
        options={{
          tabBarLabel: 'Tips',
        }}
      />

      <Tab.Screen 
        name="Emergency" 
        component={EmergencyContactsScreen}
        options={{
          tabBarLabel: 'Emergency',
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;