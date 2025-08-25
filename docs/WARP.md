# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a React Native application designed to test GPS geolocation accuracy. It's a single-screen app that compares GPS readings against a benchmark location and provides statistical analysis of location accuracy.

## Architecture

### Core Architecture
- **Single-file app structure**: The entire app logic is contained in `App.tsx`
- **No navigation library**: Single screen application with all functionality on one view
- **State management**: Uses React hooks (useState, useEffect) for local state management
- **No external API dependencies**: All processing is done client-side

### Key Dependencies
- `@react-native-community/geolocation`: Core geolocation functionality
- `react-native-permissions`: Handles location permission requests across platforms
- `react-native-safe-area-context`: Safe area handling for different device types

### Main Features
- **Single GPS reading**: Get one-time location reading
- **Continuous tracking**: Watch position changes in real-time
- **Distance calculation**: Haversine formula implementation for distance between coordinates
- **Statistical analysis**: Calculates average, min, max, standard deviation of distances from benchmark
- **Cross-platform permissions**: Handles iOS and Android location permissions differently

### App Structure
The app is organized into several functional sections:
- **Benchmark location setup**: Hardcoded reference coordinates (currently NYC)
- **Permission handling**: Platform-specific location permission requests
- **Location tracking**: Both single readings and continuous watching
- **Distance calculations**: Mathematical functions for GPS accuracy testing
- **Statistics engine**: Real-time statistical analysis of location readings
- **UI rendering**: Scrollable interface showing current readings, statistics, and history

## Development Commands

### Setup and Installation
```bash
# Install dependencies
npm install

# iOS setup (required on first clone or after native dependency changes)
bundle install
bundle exec pod install
```

### Running the App
```bash
# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS  
npm run ios
```

### Development Tools
```bash
# Run linting
npm run lint

# Run tests
npm test
```

### Platform-Specific Notes

#### iOS Development
- Requires CocoaPods for native dependencies
- Uses `PERMISSIONS.IOS.LOCATION_WHEN_IN_USE` for location access
- Run `bundle exec pod install` after any native dependency changes

#### Android Development
- Uses `PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION` for location access
- Ensure Android emulator has location services enabled for testing

## Configuration

### Benchmark Location
The benchmark coordinates are hardcoded in `App.tsx`:
```typescript
const BENCHMARK_LAT = 40.7128; // Replace with your benchmark latitude
const BENCHMARK_LON = -74.0060; // Replace with your benchmark longitude
```

Modify these values to set your testing location.

### GPS Configuration
The app uses high-accuracy GPS settings:
- `enableHighAccuracy: true`
- `timeout: 15000ms` 
- `maximumAge: 0` (no cached readings)
- `distanceFilter: 0` (get all position updates)

## Testing Methodology

The app implements a comprehensive GPS accuracy testing framework:

1. **Distance Calculation**: Uses the Haversine formula to calculate precise distances between GPS readings and the benchmark location
2. **Statistical Analysis**: Provides real-time statistics including mean, standard deviation, min/max distances
3. **Accuracy Tracking**: Records both the GPS-reported accuracy and actual distance from known location
4. **Historical Data**: Maintains reading history with timestamps for analysis

## Troubleshooting

### Location Permissions
If location readings fail, check that:
- Location permissions are granted in device settings
- Location services are enabled on the device/emulator
- The app has been granted "precise location" access (iOS 14+)

### Metro/Build Issues
- Clear Metro cache: `npx react-native start --reset-cache`
- Clean build: Delete `node_modules` and run `npm install`
- iOS: Clean Xcode build folder and re-run `bundle exec pod install`
