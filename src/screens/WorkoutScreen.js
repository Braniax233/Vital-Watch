import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useWorkout } from '../context/WorkoutContext';

const { width } = Dimensions.get('window');

// Mock workout data
const MOCK_WORKOUTS = [
  {
    id: 1,
    name: 'Full Body HIIT',
    category: 'Cardio',
    duration: 30,
    difficulty: 'Intermediate',
    exercises: 8,
    calories: 320,
    completed: false,
    icon: '🔥',
    color: '#6200ee'
  },
  {
    id: 2,
    name: 'Upper Body Strength',
    category: 'Strength',
    duration: 45,
    difficulty: 'Advanced',
    exercises: 6,
    calories: 280,
    completed: true,
    icon: '💪',
    color: '#3700b3'
  },
  {
    id: 3,
    name: 'Morning Yoga Flow',
    category: 'Yoga',
    duration: 25,
    difficulty: 'Beginner',
    exercises: 10,
    calories: 120,
    completed: false,
    icon: '🧘',
    color: '#03dac6'
  },
  {
    id: 4,
    name: 'Core Crusher',
    category: 'Strength',
    duration: 20,
    difficulty: 'Intermediate',
    exercises: 5,
    calories: 180,
    completed: false,
    icon: '⚡',
    color: '#018786'
  },
  {
    id: 5,
    name: 'Cardio Blast',
    category: 'Cardio',
    duration: 35,
    difficulty: 'Advanced',
    exercises: 7,
    calories: 400,
    completed: false,
    icon: '🏃',
    color: '#bb86fc'
  },
  {
    id: 6,
    name: 'Flexibility & Stretch',
    category: 'Yoga',
    duration: 15,
    difficulty: 'Beginner',
    exercises: 8,
    calories: 80,
    completed: false,
    icon: '🤸',
    color: '#6200ee'
  }
];

const CATEGORIES = ['All', 'Strength', 'Cardio', 'Yoga'];

// Workout Card Component
const WorkoutCard = ({ workout, onPress, onToggleComplete }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return '#03dac6';
      case 'Intermediate': return '#bb86fc';
      case 'Advanced': return '#cf6679';
      default: return '#03dac6';
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.workoutCard, workout.completed && styles.completedCard]} 
      onPress={() => onPress(workout)}
      activeOpacity={0.8}
    >
      {/* Header with icon and completion status */}
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: workout.color + '20' }]}>
          <Text style={styles.workoutIcon}>{workout.icon}</Text>
        </View>
        <TouchableOpacity 
          style={styles.completionButton}
          onPress={() => onToggleComplete(workout.id)}
        >
          <View style={[
            styles.completionIndicator, 
            workout.completed && styles.completedIndicator
          ]}>
            {workout.completed && <Text style={styles.checkMark}>✓</Text>}
          </View>
        </TouchableOpacity>
      </View>

      {/* Workout Info */}
      <Text style={styles.workoutName}>{workout.name}</Text>
      <Text style={styles.workoutCategory}>{workout.category}</Text>
      
      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{workout.duration}</Text>
          <Text style={styles.statLabel}>min</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{workout.exercises}</Text>
          <Text style={styles.statLabel}>exercises</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{workout.calories}</Text>
          <Text style={styles.statLabel}>cal</Text>
        </View>
      </View>

      {/* Difficulty Badge */}
      <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(workout.difficulty) }]}>
        <Text style={styles.difficultyText}>{workout.difficulty}</Text>
      </View>

      {/* Start Button */}
      <TouchableOpacity 
        style={[styles.startButton, { backgroundColor: workout.color }]}
        onPress={() => onPress(workout)}
      >
        <Text style={styles.startButtonText}>
          {workout.completed ? 'Do Again' : 'Start Workout'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// Category Filter Component
const CategoryFilter = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.categoryContainer}
      contentContainerStyle={styles.categoryContent}
    >
      {categories.map((category) => (
        <TouchableOpacity
          key={category}
          style={[
            styles.categoryButton,
            selectedCategory === category && styles.selectedCategoryButton
          ]}
          onPress={() => onSelectCategory(category)}
        >
          <Text style={[
            styles.categoryText,
            selectedCategory === category && styles.selectedCategoryText
          ]}>
            {category}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

// Stats Summary Component
const StatsSummary = ({ workouts }) => {
  const completedWorkouts = workouts.filter(w => w.completed).length;
  const totalCalories = workouts.filter(w => w.completed).reduce((sum, w) => sum + w.calories, 0);
  const totalMinutes = workouts.filter(w => w.completed).reduce((sum, w) => sum + w.duration, 0);

  return (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryValue}>{completedWorkouts}</Text>
        <Text style={styles.summaryLabel}>Completed</Text>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryValue}>{totalMinutes}</Text>
        <Text style={styles.summaryLabel}>Minutes</Text>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryValue}>{totalCalories}</Text>
        <Text style={styles.summaryLabel}>Calories</Text>
      </View>
    </View>
  );
};

// Main Workout Screen Component
const WorkoutScreen = ({ navigation }) => {
  const { activeWorkout, startWorkout, endWorkout } = useWorkout();
  const [workouts, setWorkouts] = useState(MOCK_WORKOUTS);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter workouts by category
  const filteredWorkouts = workouts.filter(workout => 
    selectedCategory === 'All' || workout.category === selectedCategory
  );

  // Handle workout press (navigate to workout details)
  const handleWorkoutPress = useCallback((workout) => {
    // Start the workout in context
    startWorkout(workout.name);
    
    // Navigate to workout details screen
    navigation.navigate('WorkoutDetails', { 
      workout: {
        ...workout,
        trainer: 'Sarah Smith', // Adding trainer info needed by WorkoutDetailScreen
        backgroundColor: workout.color,
        exercises: [
          {
            name: 'Warm Up',
            duration: '5 min',
            calories: 30,
            difficulty: 'Beginner'
          },
          {
            name: workout.name,
            duration: `${workout.duration} min`,
            calories: workout.calories,
            difficulty: workout.difficulty
          },
          {
            name: 'Cool Down',
            duration: '5 min',
            calories: 20,
            difficulty: 'Beginner'
          }
        ]
      }
    });
  }, [startWorkout, navigation]);

  // Toggle workout completion
  const handleToggleComplete = useCallback((workoutId) => {
    setWorkouts(prev => prev.map(workout => 
      workout.id === workoutId 
        ? { ...workout, completed: !workout.completed }
        : workout
    ));
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2D3748" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Workouts</Text>
          <Text style={styles.subtitle}>Let's get moving! 💪</Text>
        </View>
        {activeWorkout && (
          <TouchableOpacity
            style={styles.activeWorkoutBadge}
            onPress={endWorkout}
          >
            <Text style={styles.activeWorkoutText}>End Active</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Summary */}
        <StatsSummary workouts={workouts} />

        {/* Category Filter */}
        <CategoryFilter 
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Workout Grid */}
        <View style={styles.workoutGrid}>
          {filteredWorkouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onPress={handleWorkoutPress}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </View>

        {/* Empty State */}
        {filteredWorkouts.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No workouts found in {selectedCategory}</Text>
          </View>
        )}
      </ScrollView>
    </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#A0AEC0',
  },
  activeWorkoutBadge: {
    backgroundColor: '#03dac6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  activeWorkoutText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  
  // Stats Summary Styles
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },

  // Category Filter Styles
  categoryContainer: {
    marginVertical: 20,
  },
  categoryContent: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedCategoryButton: {
    backgroundColor: '#6200ee',
    borderColor: '#6200ee',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },

  // Workout Grid Styles
  workoutGrid: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  workoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  completedCard: {
    opacity: 0.8,
    borderWidth: 2,
    borderColor: '#03dac6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workoutIcon: {
    fontSize: 24,
  },
  completionButton: {
    padding: 4,
  },
  completionIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedIndicator: {
    backgroundColor: '#6BCF7F',
    borderColor: '#6BCF7F',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  workoutName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  workoutCategory: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 16,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  statLabel: {
    fontSize: 12,
    color: '#A0AEC0',
    marginTop: 2,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 16,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3748',
  },
  startButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  
  // Empty State Styles
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
  },
});

export default WorkoutScreen;