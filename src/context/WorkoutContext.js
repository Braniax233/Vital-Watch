import { createContext, useContext, useState } from 'react';

const WorkoutContext = createContext();

export const WorkoutProvider = ({ children }) => {
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [workoutHistory, setWorkoutHistory] = useState([]);

  const startWorkout = (type) => {
    const workout = {
      id: Date.now(),
      type,
      startTime: new Date(),
      endTime: null,
      vitals: [],
      duration: 0,
    };
    setActiveWorkout(workout);
  };

  const endWorkout = () => {
    if (activeWorkout) {
      const endedWorkout = {
        ...activeWorkout,
        endTime: new Date(),
        duration: (new Date() - new Date(activeWorkout.startTime)) / 1000 / 60, // in minutes
      };
      setWorkoutHistory(prev => [...prev, endedWorkout]);
      setActiveWorkout(null);
    }
  };

  const addVitalToWorkout = (vital) => {
    if (activeWorkout) {
      setActiveWorkout(prev => ({
        ...prev,
        vitals: [...prev.vitals, { ...vital, timestamp: new Date() }],
      }));
    }
  };

  return (
    <WorkoutContext.Provider value={{
      activeWorkout,
      workoutHistory,
      startWorkout,
      endWorkout,
      addVitalToWorkout,
    }}>
      {children}
    </WorkoutContext.Provider>
  );
};

export const useWorkout = () => useContext(WorkoutContext);
