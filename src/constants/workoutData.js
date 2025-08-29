export const WORKOUT_CATEGORIES = [
  { id: 'all', name: 'All', icon: 'fitness-outline' },
  { id: 'strength', name: 'Strength', icon: 'barbell-outline' },
  { id: 'cardio', name: 'Cardio', icon: 'heart-outline' },
  { id: 'yoga', name: 'Yoga', icon: 'leaf-outline' },
  { id: 'hiit', name: 'HIIT', icon: 'flash-outline' },
  { id: 'flexibility', name: 'Flexibility', icon: 'body-outline' },
];

export const WORKOUTS = [
  {
    id: '1',
    name: 'Full Body Strength',
    category: 'strength',
    difficulty: 'intermediate',
    duration: 45,
    image: require('../../assets/training.jpg'),
    progress: 75,
    completed: false,
    exercises: [
      {
        name: 'Barbell Squats',
        sets: 4,
        reps: '8-10',
        rest: '90 sec',
        notes: 'Focus on form and depth'
      },
      {
        name: 'Bench Press',
        sets: 4,
        reps: '8-10',
        rest: '90 sec',
        notes: 'Keep elbows at 45 degrees'
      },
      {
        name: 'Bent-Over Rows',
        sets: 3,
        reps: '10-12',
        rest: '60 sec',
        notes: 'Squeeze shoulder blades'
      },
      {
        name: 'Overhead Press',
        sets: 3,
        reps: '10-12',
        rest: '60 sec',
        notes: 'Maintain core stability'
      }
    ]
  },
  {
    id: '2',
    name: 'HIIT Cardio Blast',
    category: 'hiit',
    difficulty: 'advanced',
    duration: 30,
    image: require('../../assets/cardio.jpg'),
    progress: 0,
    completed: false,
    exercises: [
      {
        name: 'Burpees',
        duration: '45 sec',
        rest: '15 sec',
        rounds: 3
      },
      {
        name: 'Mountain Climbers',
        duration: '45 sec',
        rest: '15 sec',
        rounds: 3
      },
      {
        name: 'Jump Squats',
        duration: '45 sec',
        rest: '15 sec',
        rounds: 3
      },
      {
        name: 'High Knees',
        duration: '45 sec',
        rest: '15 sec',
        rounds: 3
      }
    ]
  },
  {
    id: '3',
    name: 'Yoga Flow',
    category: 'yoga',
    difficulty: 'beginner',
    duration: 60,
    image: require('../../assets/yoga.jpg'),
    progress: 100,
    completed: true,
    exercises: [
      {
        name: 'Sun Salutation A',
        rounds: 5,
        notes: 'Focus on breath'
      },
      {
        name: 'Warrior Series',
        duration: '15 min',
        notes: 'Both sides'
      },
      {
        name: 'Balance Poses',
        duration: '10 min',
        notes: 'Tree, Eagle, Dancer'
      },
      {
        name: 'Final Relaxation',
        duration: '10 min',
        notes: 'Savasana'
      }
    ]
  },
  {
    id: '4',
    name: 'Core Crusher',
    category: 'strength',
    difficulty: 'intermediate',
    duration: 20,
    image: require('../../assets/core.jpg'),
    progress: 30,
    completed: false,
    exercises: [
      {
        name: 'Plank Hold',
        duration: '60 sec',
        sets: 3,
        rest: '30 sec'
      },
      {
        name: 'Russian Twists',
        reps: '20 each side',
        sets: 3,
        rest: '30 sec'
      },
      {
        name: 'Bicycle Crunches',
        duration: '45 sec',
        sets: 3,
        rest: '30 sec'
      },
      {
        name: 'Leg Raises',
        reps: '15',
        sets: 3,
        rest: '30 sec'
      }
    ]
  },
  {
    id: '5',
    name: 'Flexibility Flow',
    category: 'flexibility',
    difficulty: 'beginner',
    duration: 40,
    image: require('../../assets/stretching.jpg'),
    progress: 0,
    completed: false,
    exercises: [
      {
        name: 'Dynamic Stretching',
        duration: '10 min',
        notes: 'Full body warm-up'
      },
      {
        name: 'Static Stretches',
        duration: '20 min',
        notes: 'Hold each pose 30-60 sec'
      },
      {
        name: 'Joint Mobility',
        duration: '5 min',
        notes: 'Gentle rotations'
      },
      {
        name: 'Cool Down',
        duration: '5 min',
        notes: 'Light stretching'
      }
    ]
  }
];
