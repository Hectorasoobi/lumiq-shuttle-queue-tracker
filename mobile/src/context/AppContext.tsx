import React, { createContext, useContext, useState, useEffect } from 'react';
import { LayoutAnimation, UIManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Types
export type HistoricData = { stop: string; day: string; time: string; avg: number };
export type Ratings = { totalScore: number; count: number };
export type Sensors = { camera: number; sensor: number; feedback: number };

type AppContextType = {
  currentStop: string;
  setCurrentStop: (val: string) => void;
  shuttleCapacity: number;
  sensors: Sensors;
  setSensors: (val: Sensors) => void;
  estimatedQueue: number;
  confidenceScore: number;
  historicData: HistoricData[];
  addHistoricData: (data: HistoricData) => void;
  ratings: Ratings;
  addRating: (val: number) => void;
  isAdminMode: boolean;
  setIsAdminMode: (val: boolean) => void;
};

const defaultHistoricData: HistoricData[] = [
  { stop: "Main Campus Gate", day: "Weekday", time: "08:00 - 10:00", avg: 45 },
  { stop: "Main Campus Gate", day: "Weekday", time: "10:00 - 12:00", avg: 15 },
  { stop: "Dormitory Stop", day: "Weekday", time: "08:00 - 10:00", avg: 30 },
  { stop: "Station Stop", day: "Weekday", time: "08:00 - 10:00", avg: 25 },
  { stop: "Shuttle Stop A", day: "Weekday", time: "08:00 - 10:00", avg: 10 }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStop, setCurrentStop] = useState<string>('Çekmeköy Metrogarden - Şile');
  const [shuttleCapacity] = useState(40);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  const [sensors, setSensors] = useState<Sensors>({ camera: 18, sensor: 20, feedback: 22 });
  const [historicData, setHistoricData] = useState<HistoricData[]>(defaultHistoricData);
  const [ratings, setRatings] = useState<Ratings>({ totalScore: 54, count: 12 });

  // Load from AsyncStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedHistory = await AsyncStorage.getItem('lumiq_history');
        if (storedHistory) setHistoricData(JSON.parse(storedHistory));
        else await AsyncStorage.setItem('lumiq_history', JSON.stringify(defaultHistoricData));

        const storedRatings = await AsyncStorage.getItem('lumiq_ratings');
        if (storedRatings) setRatings(JSON.parse(storedRatings));
      } catch (e) {
        console.error("Failed to load local storage", e);
      }
    };
    loadData();
  }, []);

  const addHistoricData = async (data: HistoricData) => {
    const newData = [...historicData, data];
    setHistoricData(newData);
    await AsyncStorage.setItem('lumiq_history', JSON.stringify(newData));
  };

  const addRating = async (val: number) => {
    const newRatings = { totalScore: ratings.totalScore + val, count: ratings.count + 1 };
    setRatings(newRatings);
    await AsyncStorage.setItem('lumiq_ratings', JSON.stringify(newRatings));
  };

  // Background fluctuation simulation
  useEffect(() => {
    if (isAdminMode) return; // Don't fluctuate if admin is playing with sliders

    const interval = setInterval(() => {
      setSensors(prev => {
        const changeCam = Math.floor(Math.random() * 5) - 2;
        const changeSen = Math.floor(Math.random() * 5) - 2;
        let newC = prev.camera + changeCam;
        let newS = prev.sensor + changeSen;
        if (newC < 0) newC = 0; if (newC > 80) newC = 80;
        if (newS < 0) newS = 0; if (newS > 80) newS = 80;
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        return { ...prev, camera: newC, sensor: newS };
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [isAdminMode]);

  // Derived calculations
  const rawQueue = (sensors.camera * 0.45) + (sensors.sensor * 0.35) + (sensors.feedback * 0.20);
  const estimatedQueue = Math.round(rawQueue);

  const maxVal = Math.max(sensors.camera, sensors.sensor, sensors.feedback);
  const minVal = Math.min(sensors.camera, sensors.sensor, sensors.feedback);
  const diff = maxVal - minVal;
  
  let conf = 98 - (diff * 2);
  if (conf < 20) conf = 20;
  if (conf > 99) conf = 99;
  const confidenceScore = conf;

  const animatedSetSensors = (val: Sensors) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSensors(val);
  };

  return (
    <AppContext.Provider value={{
      currentStop, setCurrentStop, shuttleCapacity,
      sensors, setSensors: animatedSetSensors, estimatedQueue, confidenceScore,
      historicData, addHistoricData, ratings, addRating,
      isAdminMode, setIsAdminMode
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error("useAppContext must be used within an AppProvider");
  return context;
};
