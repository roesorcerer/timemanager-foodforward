// screens/ClockInScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, 
         Image, SafeAreaView} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Button from '../components/Button';
import ManualEntryModal from '@/components/ManualEntryModal';
import { TimeEntry } from '@/constants/types/TimeEntry';
import uuid from 'react-native-uuid';
import {addTimeEntry, updateClockOut} from '../database/NewJsonDatabase'


const ClockInScreen = () => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [timer, setTimer] = useState(0); // Time in seconds
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [clockInTime, setClockInTime] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string>('');



  // Format time as HH:MM:SS
  const formatTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Format date for clock-in timestamp
  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Handle clock in/out
  const handleClockAction = async () => {
    if (!isClockedIn) {
      // Clock In
      setIsClockedIn(true);
      const now = new Date();
      setClockInTime(formatDate(now));


      // Start timer
      const id = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
      setIntervalId(id);

      const newEntry: TimeEntry = {
        id: uuid.v4() as string,
        employeeId: 'employee123',
        clockIn: clockInTime,
        isClockedIn: true,
      }
      //const db_entry = await addTimeEntry(newEntry);
      //setCurrentEntryId(db_entry.id)

    } else {
      // Clock Out
      setIsClockedIn(false);
      const now = new Date();
      // Stop timer
      if (intervalId) {
        clearInterval(intervalId);
        setIntervalId(null);
      }
      
      // Here you would save the clock-out data to your database
      console.log(`Clocked out. Worked for ${formatTime(timer)}`);
      //const db_entry = await updateClockOut(currentEntryId, false, formatDate(now), 'taskID123')

      // Reset timer after saving data
      setTimeout(() => {
        setTimer(0);
      }, 2000);
    }
  };

  // Clean up interval on component unmount
  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);



  const handleBack = () => {
    // Navigate back to home screen 
    router.push('/home');
  };


  const handleSaveManualEntry = () => {

  };

  const handleManualEntry = () => {
    setIsModalVisible(true);
  };


  return (
    
    <Screen>

        <Text style={styles.appTitle}>FoodForward</Text>
        
        <TouchableOpacity style={styles.profileButton}>
          <Image 
            source={require('../assets/images/logo.jpeg')} 
            style={styles.profileImage}
          />
        </TouchableOpacity>

        {/* Clock Section */}
        <View style={styles.clockSection}>
          <Text style={styles.statusTitle}>
            {isClockedIn ? 'You are Clocked In' : 'Clock in to Start Shift'}
          </Text>
          
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>Time Worked Today:</Text>
            <Text style={styles.timeDisplay}>{formatTime(timer)}</Text>
          </View>

          <Button 
            style={
              isClockedIn ? styles.clockOutButton : styles.clockInButton
            }
            onPress={handleClockAction}
            title={isClockedIn ? 'Clock Out' : 'Clock In'}
          >
          </Button>
          
          {isClockedIn && (
            <Text style={styles.clockInTimestamp}>
              Clock in at: {clockInTime.toString()}
            </Text>
          )}
          
          <Button 
            style={styles.manualEntryButton} 
            onPress={handleManualEntry} 
            title="Manual Time Entry"
          />

          {/* Manual Entry Modal */}
          <ManualEntryModal
            visible={isModalVisible}
            onClose={() => setIsModalVisible(false)}
            onSave={handleSaveManualEntry}
          />
         
        </View>

        {/* Back Button */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBack}
        >
          <FontAwesome5 name="arrow-left" size={20} color="#FFF" />
        </TouchableOpacity>

    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    backgroundColor: '#f2f2f7',
    margin: 10,
    borderRadius: 25,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  menuButton: {
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  menuButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  clockSection: {
    paddingHorizontal: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    color: '#333',
    backgroundColor: '#f9f9e0', // Light yellow background
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    overflow: 'hidden',
    width: '100%',
    textAlign: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  timeLabel: {
    fontSize: 16,
    color: '#666',
  },
  timeDisplay: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  actionButton: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 24,
    marginBottom: 20,
    width: '80%',
    alignItems: 'center',
  },
  clockInButton: {
    width: 200, // Diameter of the circle
    height: 200, // Diameter of the circle
    borderRadius: 100, // Half of width/height to make it a circle
    justifyContent: 'center', // Center text inside button
    alignItems: 'center', // Center text inside button
    shadowColor: '#000', // Optional: Adds shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5, // Android shadow
    backgroundColor: '#0000FF', // Light green
  },
  clockOutButton: {
    width: 200, // Diameter of the circle
    height: 200, // Diameter of the circle
    borderRadius: 100, // Half of width/height to make it a circle
    justifyContent: 'center', // Center text inside button
    alignItems: 'center', // Center text inside button
    shadowColor: '#000', // Optional: Adds shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5, // Android shadow
    backgroundColor: '#f0cece', // Light red
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  clockInTimestamp: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  markerContainer: {
    marginVertical: 20,
    alignItems: 'center',
  },
  markerCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6b4c70', // Purple
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  manualEntryButton: {
    backgroundColor: '#4b5563', // Dark gray
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginTop: 10,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000', // Optional: Adds shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5 // Android shadow
  },
  manualEntryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#5a795b', // Green
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    shadowColor: '#000', // Optional: Adds shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    marginTop: 10,
    width: '80%',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6b7280',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ClockInScreen;