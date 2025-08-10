import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import Button from '../../components/Button';
import ManualEntryModal from '@/screens/employee/ManualEntryModal';
import { Colors } from '../../constants/Theme';
import { useUserInfo } from '../../hooks/useUserInfo';
import ClockOutModal from './ClockOutModal';
import { useTimeManagementContext } from '@/context/TimeManagementContext';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { homeStyles } from '../../styles/homeStyles';


const UserHomeScreen = () => {
  const { user } = useHeaderUser();
  const userId = user?.id || '';

  const {
    userInfo,
  } = useUserInfo(userId);
  
  const maxWeeklyHours = userInfo?.max_hours ?? 10;

  const {
    isClockedIn,
    loading: timeManagementLoading,
    error,
    weeklyShifts,
    fetchWeeklyData,
    weekRangeLabel,
    refreshAll,
    clockIn,
    elapsedTime,
    clockInTime,
    clockOutWithDetails
  } = useTimeManagementContext();

  const loading = timeManagementLoading;

  useEffect(() => {
    if (userId) {
      fetchWeeklyData();
    }
  }, [userId, fetchWeeklyData]);


  const [description, setDescription] = useState('');
  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);




  const handleSaveManualEntry = async () => {
    setIsManualModalVisible(false);
    await fetchWeeklyData();
  };

  const handleConfirmClockOut = async () => {
    setIsClockOutModalVisible(false);
    await fetchWeeklyData();
  }

  const handleClockButtonPress = async () => {  
    if (isClockedIn) {
      setIsClockOutModalVisible(true);
    } else {
      try {
        await clockIn();
      } catch (error) {
        console.error('Error handling clock in:', error);
        Alert.alert('Error', 'Failed to clock in. Please try again.');
      }
    }
  };



  const formattedClockIn = clockInTime? new Date(clockInTime).toLocaleString('en-US', 
    { month: '2-digit', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true,}) : '';
  
  const weekRange = weekRangeLabel;


  // Calculate non-rejected submitted hours from the time management data
  const weeklySubmittedHours = weeklyShifts.reduce((total, shift) => total + (shift.duration || 0) / 3600, 0);
  const weeklyPercentage = (weeklySubmittedHours / maxWeeklyHours) * 100;


  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View style={homeStyles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={homeStyles.errorContainer}>
        <Text style={homeStyles.errorText}>Error: {error}</Text>
        <Button
          onPress={refreshAll}
          title="Retry"
          color={Colors.light.buttonPrimary}
        />
      </View>
    );
  }

  return (
    <View style={homeStyles.container}>
        {/* Weekly Progress Card */}
        <View style={homeStyles.progressCard}>
          <Text style={homeStyles.cardTitle}>Weekly Progress</Text>
          <Text style={homeStyles.cardSubtext}>{weekRange}</Text>
          
          {/* Exceeded Hours Warning */}
          {weeklySubmittedHours > maxWeeklyHours && (
            <Text style={homeStyles.exceededText}>You've exceeded maximum weekly hours</Text>
          )}

          {/* Progress Bar*/}
          <View style={homeStyles.progressBar}>
            <View style={[homeStyles.progressBarFill, {width: `${Math.min(weeklyPercentage, 100)}%`, backgroundColor: weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a', }]} />
          </View>

          {/* Hours Text */}
          <View style={homeStyles.progressTextContainer}>
            <Text style={homeStyles.progressText}>
              <Text style={{ color:  weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a' }}>{weeklySubmittedHours.toFixed(1)}</Text>
              /{maxWeeklyHours} hours
            </Text>
          </View>
        </View>

        {/* Main Clock In Section*/}
        <View style={homeStyles.clockCard}>
          <View style={homeStyles.clockCardContainer}>
            {/* Timer */}
            <View>
              <Text style={homeStyles.progressTimer}>{formatTime(elapsedTime)}</Text>
            </View>

            {/* Clock In Information */}
            {isClockedIn && (
              <View>
                <Text style={homeStyles.clockedInTime}>
                  Clocked in at: {formattedClockIn}
                </Text>
              
              </View>
            )}
            {/* Clock In/Out Button */}
            <Pressable
              disabled={loading}
              style={[homeStyles.clockButton, { backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6', opacity: loading ? 0.7 : 1 }]}
              onPress={handleClockButtonPress}
            >
              <Text style={homeStyles.clockButtonText}>
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </Text>
            </Pressable>
          </View>
        
        
        </View>


      {/* Modals */}
      <ManualEntryModal
        visible={isManualModalVisible}
        onClose={() => setIsManualModalVisible(false)}
        onSave={handleSaveManualEntry}
        userId={userId}
        shiftId=""
        description={description}
        setDescription={setDescription}
      />

      <ClockOutModal
        visible={isClockOutModalVisible}
        onClose={() => setIsClockOutModalVisible(false)}
        onConfirm={handleConfirmClockOut}
        description={description}
        setDescription={setDescription}
        selectedTasks={selectedTasks}
        setSelectedTasks={setSelectedTasks}
        userId={userId}
        maxWeeklyHours={maxWeeklyHours}
        clockOutWithDetails={clockOutWithDetails}
      />
    </View>
  );
};



export default UserHomeScreen;