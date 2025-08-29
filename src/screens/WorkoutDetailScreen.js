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
  Image,
} from 'react-native';
import { useWorkout } from '../context/WorkoutContext';

const { width } = Dimensions.get('window');

// Enhanced mock data with trainers and images
const MOCK_WORKOUTS = [
  {
    id: 1,
    name: 'Strength',
    trainer: 'Patrick Young',
    category: 'Strength',
    duration: 25,
    difficulty: 'Intermediate',
    exercises: 8,
    calories: 524,
    completed: false,
    day: 14,
    isToday: true,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=200&fit=crop',
    color: '#1a1a1a'
  },
  {
    id: 2,
    name: 'Upper Body Strength',
    trainer: 'Sarah Johnson',
    category: 'Strength',
    duration: 45,
    difficulty: 'Advanced',
    exercises: 6,
    calories: 380,
    completed: true,
    day: 13,
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&h=200&fit=crop',
    color: '#2D3748'
  },
  {
    id: 3,
    name: 'Morning Yoga Flow',
    trainer: 'Emma Wilson',
    category: 'Yoga',
    duration: 25,
    difficulty: 'Beginner',
    exercises: 10,
    calories: 120,
    completed: false,
    day: 15,
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=200&fit=crop',
    color: '#059669'
  },
  {
    id: 4,
    name: 'HIIT Cardio',
    trainer: 'Mike Davis',
    category: 'Cardio',
    duration: 30,
    difficulty: 'Advanced',
    exercises: 12,
    calories: 450,
    completed: false,
    day: 16,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=200&fit=crop',
    color: '#DC2626'
  }
];

const CATEGORIES = [
  { name: 'Cardio', level: 'Beginner', color: '#DC2626' },
  { name: 'Yoga', level: 'Beginner', color: '#059669' }
];

const CALENDAR_DAYS = [
  { day: 'Sun', date: 14 },
  { day: 'Mon', date: 15 },
  { day: 'Tue', date: 16, isToday: true },
  { day: 'Wed', date: 17 },
  { day: 'Thu', date: 18 },
  { day: 'Fri', date: 19 },
  { day: 'Sat', date: 20 }
];

// Calendar Component
const CalendarView = ({ days, selectedDate, onDateSelect }) => {
  return (
    <View style={styles.calendarContainer}>
      {days.map((dayInfo) => (
        <TouchableOpacity
          key={dayInfo.date}
          style={[
            styles.calendarDay,
            dayInfo.isToday && styles.todayCalendarDay
          ]}
          onPress={() => onDateSelect(dayInfo.date)}
        >
          <Text style={[
            styles.calendarDayText,
            dayInfo.isToday && styles.todayCalendarDayText
          ]}>
            {dayInfo.day}
          </Text>
          <Text style={[
            styles.calendarDateText,
            dayInfo.isToday && styles.todayCalendarDateText
          ]}>
            {dayInfo.date}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Today's Session Card
const TodaySessionCard = ({ workout, onPress }) => {
  if (!workout) return null;

  return (
    <TouchableOpacity 
      style={styles.todaySessionCard} 
      onPress={() => onPress(workout)}
      activeOpacity={0.9}
    >
      <View style={styles.todaySessionContent}>
        <View style={styles.todaySessionInfo}>
          <View style={styles.todaySessionHeader}>
            <Text style={styles.todaySessionDay}>Day {workout.day}</Text>
            <TouchableOpacity style={styles.playButton}>
              <Text style={styles.playButtonText}>▶</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.todaySessionTitle}>{workout.name}</Text>
          <Text style={styles.todaySessionTrainer}>{workout.trainer}</Text>
          
          <View style={styles.todaySessionStats}>
            <View style={styles.todaySessionStat}>
              <Text style={styles.todaySessionStatIcon}>⏱</Text>
              <Text style={styles.todaySessionStatText}>{workout.duration} Min</Text>
            </View>
            <View style={styles.todaySessionStat}>
              <Text style={styles.todaySessionStatIcon}>🔥</Text>
              <Text style={styles.todaySessionStatText}>{workout.calories} Kcal</Text>
            </View>
          </View>
        </View>
      </View>
      
      {/* Background image overlay */}
      <View style={styles.todaySessionImageOverlay} />
    </TouchableOpacity>
  );
};

// Category Card Component
const CategoryCard = ({ category, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.categoryCard, { backgroundColor: category.color + '15' }]}
      onPress={() => onPress(category)}
      activeOpacity={0.8}
    >
      <View style={styles.categoryContent}>
        <Text style={[styles.categoryName, { color: category.color }]}>
          {category.name}
        </Text>
        <Text style={styles.categoryLevel}>{category.level}</Text>
      </View>
      <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
        <Text style={styles.categoryIconText}>
          {category.name === 'Cardio' ? '🏃‍♀️' : '🧘‍♀️'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Article Card Component (placeholder for bottom section)
const ArticleSection = () => {
  return (
    <View style={styles.articleSection}>
      <Text style={styles.sectionTitle}>Articles</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.articleCard}>
          <View style={styles.articleImagePlaceholder} />
        </View>
        <View style={styles.articleCard}>
          <View style={styles.articleImagePlaceholder} />
        </View>
      </ScrollView>
    </View>
  );
};

// Main Training Plan Screen
const WorkoutScreen = ({ navigation }) => {
  const { activeWorkout, startWorkout, endWorkout } = useWorkout();
  const [workouts] = useState(MOCK_WORKOUTS);
  const [selectedDate, setSelectedDate] = useState(16);

  const todayWorkout = workouts.find(w => w.isToday);

  const handleWorkoutPress = useCallback((workout) => {
    startWorkout(workout.name);
    
    navigation.navigate('WorkoutDetails', { 
      workout: {
        ...workout,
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

  const handleCategoryPress = useCallback((category) => {
    // Navigate to category-specific workout list
    console.log('Category pressed:', category.name);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>My Training Plan</Text>
          <TouchableOpacity style={styles.notificationButton}>
            <View style={styles.notificationDot} />
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Calendar */}
        <CalendarView 
          days={CALENDAR_DAYS}
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Today's Session */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Session</Text>
          <TodaySessionCard 
            workout={todayWorkout}
            onPress={handleWorkoutPress}
          />
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((category, index) => (
              <CategoryCard
                key={index}
                category={category}
                onPress={handleCategoryPress}
              />
            ))}
          </View>
        </View>

        {/* Articles */}
        <ArticleSection />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  
  // Header Styles
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationIcon: {
    fontSize: 20,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4757',
    zIndex: 1,
  },

  // Calendar Styles
  calendarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
  },
  calendarDay: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    flex: 1,
  },
  todayCalendarDay: {
    backgroundColor: '#FF4757',
    borderRadius: 20,
    marginHorizontal: 2,
  },
  calendarDayText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 4,
  },
  todayCalendarDayText: {
    color: '#FFFFFF',
  },
  calendarDateText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  todayCalendarDateText: {
    color: '#FFFFFF',
  },

  // Content Styles
  content: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  contentContainer: {
    paddingBottom: 100,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },

  // Today's Session Styles
  todaySessionCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    padding: 20,
    minHeight: 140,
    position: 'relative',
    overflow: 'hidden',
  },
  todaySessionContent: {
    zIndex: 2,
  },
  todaySessionInfo: {
    flex: 1,
  },
  todaySessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  todaySessionDay: {
    fontSize: 12,
    color: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontWeight: '500',
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    color: '#2A2A2A',
    fontSize: 12,
    marginLeft: 2,
  },
  todaySessionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  todaySessionTrainer: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 16,
  },
  todaySessionStats: {
    flexDirection: 'row',
    gap: 20,
  },
  todaySessionStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todaySessionStatIcon: {
    fontSize: 16,
  },
  todaySessionStatText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  todaySessionImageOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 1,
  },

  // Categories Styles
  categoriesGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 80,
  },
  categoryContent: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  categoryLevel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  categoryIconText: {
    fontSize: 20,
  },

  // Articles Styles
  articleSection: {
    paddingLeft: 20,
  },
  articleCard: {
    width: 120,
    height: 80,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  articleImagePlaceholder: {
    flex: 1,
    backgroundColor: '#E0E0E0',
  },
});

export default WorkoutScreen;