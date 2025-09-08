import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
  TextInput,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { styles } from './styles';

// Type definitions
interface LocationReading {
  latitude: number;
  longitude: number;
  accuracy: number;
  distance: number;
  timestamp: string;
}

interface Statistics {
  avgDistance: string;
  minDistance: string;
  maxDistance: string;
  stdDev: string;
  avgAccuracy: string;
  sampleCount: number;
}

const App = () => {
  const [currentLocation, setCurrentLocation] = useState<LocationReading | null>(null);
  const [benchmarkLat, setBenchmarkLat] = useState<string>('37.936722');
  const [benchmarkLon, setBenchmarkLon] = useState<string>('-122.534278');
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [readings, setReadings] = useState<LocationReading[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);

  useEffect(() => {
    // Request location permission on app start
    requestLocationPermission();
    
    // iOS will automatically prompt for location permission when needed
    return () => {
      if (watchId) {
        Geolocation.clearWatch(watchId);
      }
    };
  }, []);

  const requestLocationPermission = () => {
    Geolocation.requestAuthorization();
  };

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const toRadians = (degrees: number): number => degrees * (Math.PI / 180);

  const calculateStatistics = (readingsArray: LocationReading[]): Statistics | null => {
    if (readingsArray.length === 0) return null;

    const distances = readingsArray.map(r => r.distance);
    const accuracies = readingsArray.map(r => r.accuracy);
    
    const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
    const minDistance = Math.min(...distances);
    const maxDistance = Math.max(...distances);
    const avgAccuracy = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
    
    // Calculate standard deviation
    const variance = distances.reduce((sum, dist) => sum + Math.pow(dist - avgDistance, 2), 0) / distances.length;
    const stdDev = Math.sqrt(variance);

    return {
      avgDistance: avgDistance.toFixed(2),
      minDistance: minDistance.toFixed(2),
      maxDistance: maxDistance.toFixed(2),
      stdDev: stdDev.toFixed(2),
      avgAccuracy: avgAccuracy.toFixed(1),
      sampleCount: readingsArray.length,
    };
  };

  const startTracking = () => {
    const lat = parseFloat(benchmarkLat);
    const lon = parseFloat(benchmarkLon);
    
    if (isNaN(lat) || isNaN(lon)) {
      Alert.alert('Invalid Coordinates', 'Please enter valid latitude and longitude values.');
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
      distanceFilter: 0, // Get all updates
    };

    const id = Geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const timestamp = new Date().toLocaleTimeString();
        
        const distance = calculateDistance(
          lat,
          lon,
          latitude,
          longitude
        );

        const reading = {
          latitude,
          longitude,
          accuracy,
          distance,
          timestamp,
        };

        setCurrentLocation(reading);
        setReadings(prev => {
          const newReadings = [...prev, reading];
          setStatistics(calculateStatistics(newReadings));
          return newReadings;
        });
      },
      (error) => {
        console.error('GPS Error:', error);
        Alert.alert('GPS Error', error.message);
        setIsTracking(false);
      },
      options
    );

    setWatchId(id);
    setIsTracking(true);
  };

  const stopTracking = () => {
    if (watchId) {
      Geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
  };

  const clearReadings = () => {
    setReadings([]);
    setStatistics(null);
    setCurrentLocation(null);
  };

  const getCurrentReading = () => {
    const lat = parseFloat(benchmarkLat);
    const lon = parseFloat(benchmarkLon);
    
    if (isNaN(lat) || isNaN(lon)) {
      Alert.alert('Invalid Coordinates', 'Please enter valid latitude and longitude values.');
      return;
    }

    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const timestamp = new Date().toLocaleTimeString();
        
        const distance = calculateDistance(
          lat,
          lon,
          latitude,
          longitude
        );

        const reading = {
          latitude,
          longitude,
          accuracy,
          distance,
          timestamp,
        };

        setCurrentLocation(reading);
      },
      (error) => {
        console.error('GPS Error:', error);
        Alert.alert('GPS Error', error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  return (
    <ScrollView style={styles.container} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.safeArea}>
        <Text style={styles.title}>GPS Accuracy Checker</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Benchmark Location</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Latitude:</Text>
          <TextInput
            style={styles.input}
            value={benchmarkLat}
            onChangeText={setBenchmarkLat}
            placeholder="40.7128"
            keyboardType="numeric"
            returnKeyType="next"
          />
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Longitude:</Text>
          <TextInput
            style={styles.input}
            value={benchmarkLon}
            onChangeText={setBenchmarkLon}
            placeholder="-74.0060"
            keyboardType="numeric"
            returnKeyType="done"
          />
        </View>
        <Text style={styles.coordinates}>
          Current: {parseFloat(benchmarkLat).toFixed(6)}, {parseFloat(benchmarkLon).toFixed(6)}
        </Text>
      </View>

      {currentLocation && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current GPS Reading</Text>
          <Text style={styles.coordinates}>
            Lat: {currentLocation.latitude.toFixed(6)}
          </Text>
          <Text style={styles.coordinates}>
            Lon: {currentLocation.longitude.toFixed(6)}
          </Text>
          <Text style={styles.accuracy}>
            GPS Accuracy: ±{currentLocation.accuracy.toFixed(1)}m
          </Text>
          <Text style={styles.distance}>
            Distance from Benchmark: {currentLocation.distance.toFixed(2)}m
          </Text>
          <Text style={styles.timestamp}>
            Time: {currentLocation.timestamp}
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.button} 
          onPress={getCurrentReading}
        >
          <Text style={styles.buttonText}>Get Single Reading</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, isTracking ? styles.stopButton : styles.startButton]} 
          onPress={isTracking ? stopTracking : startTracking}
        >
          <Text style={styles.buttonText}>
            {isTracking ? 'Stop Tracking' : 'Start Continuous Tracking'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.clearButton]} 
          onPress={clearReadings}
        >
          <Text style={styles.buttonText}>Clear Data</Text>
        </TouchableOpacity>
      </View>

      {statistics && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistics ({statistics.sampleCount} readings)</Text>
          <Text style={styles.stat}>Avg Distance: {statistics.avgDistance}m</Text>
          <Text style={styles.stat}>Min Distance: {statistics.minDistance}m</Text>
          <Text style={styles.stat}>Max Distance: {statistics.maxDistance}m</Text>
          <Text style={styles.stat}>Std Deviation: {statistics.stdDev}m</Text>
          <Text style={styles.stat}>Avg GPS Accuracy: ±{statistics.avgAccuracy}m</Text>
        </View>
      )}

      {readings.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Readings</Text>
          {readings.slice(-5).reverse().map((reading, index) => (
            <View key={index} style={styles.reading}>
              <Text style={styles.readingText}>
                {reading.timestamp}: {reading.distance.toFixed(2)}m 
                (±{reading.accuracy.toFixed(1)}m)
              </Text>
            </View>
          ))}
        </View>
      )}
      </View>
    </ScrollView>
  );
};

export default App;