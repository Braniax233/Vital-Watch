import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WorkoutCard = ({ 
  workout, 
  onPress, 
  isSelected = false, 
  onMarkComplete 
}) => {
  const difficultyColor = {
    beginner: '#4CAF50',
    intermediate: '#FF9800',
    advanced: '#F44336'
  };

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        isSelected && styles.selectedCard
      ]} 
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image source={workout.image} style={styles.image} />
        {workout.completed && (
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{workout.name}</Text>
        <View style={styles.detailsRow}>
          <View style={styles.detail}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{workout.duration} min</Text>
          </View>
          <View style={styles.detail}>
            <Ionicons name="fitness-outline" size={16} color="#666" />
            <Text style={[
              styles.detailText, 
              { color: difficultyColor[workout.difficulty] }
            ]}>
              {workout.difficulty.charAt(0).toUpperCase() + workout.difficulty.slice(1)}
            </Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${workout.progress || 0}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>{workout.progress || 0}%</Text>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.markButton}
        onPress={() => onMarkComplete(workout.id)}
      >
        <Ionicons 
          name={workout.completed ? "checkmark-circle" : "checkmark-circle-outline"} 
          size={24} 
          color={workout.completed ? "#4CAF50" : "#666"}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 15,
    flexDirection: 'row',
    overflow: 'hidden',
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
  selectedCard: {
    borderColor: '#6200ee',
    borderWidth: 2,
  },
  imageContainer: {
    width: 100,
    height: 100,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  completedBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 2,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6200ee',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#666666',
    width: 35,
  },
  markButton: {
    padding: 12,
    justifyContent: 'center',
  },
});

export default WorkoutCard;
