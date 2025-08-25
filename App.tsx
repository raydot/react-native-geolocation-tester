import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
  TextInput,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';

const App = () => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [benchmarkLat, setBenchmarkLat] = useState('37.936722');
  const [benchmarkLon, setBenchmarkLon] = useState('-122.534278');
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState(null);
  const [readings, setReadings] = useState([]);
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    // iOS will automatically prompt for location permission when needed
    return () => {
      if (watchId) {
        Geolocation.clearWatch(watchId);
      }
    };
  }, []);

  // Remove the permission request function since iOS handles it automatically

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const toRadians = (degrees) => degrees * (Math.PI / 180);

  const calculateStatistics = (readingsArray) => {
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  coordinates: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    width: 90,
    flexShrink: 0,
  },
  input: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    fontFamily: 'monospace',
    backgroundColor: '#f9f9f9',
  },
  safeArea: {
    paddingTop: 50,
  },
  accuracy: {
    fontSize: 16,
    color: '#2196F3',
    marginTop: 5,
  },
  distance: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF9800',
    marginTop: 5,
  },
  timestamp: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  clearButton: {
    backgroundColor: '#FF9800',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stat: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  reading: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 5,
  },
  readingText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#666',
  },
});

export default App;