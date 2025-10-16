import React, { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import ClockOutModal from './ClockOutModal';
import { homeStyles } from '@/styles/homeStyles';
import { useAuthenticatedUser, useUser, useWeeklyData, useActiveShift, useClockIn } from '@/hooks/useTimeEntry';
import { useTimer } from '@/hooks/useTimer';
import { TimeEntry } from '@/models/TimeEntry';
import { User } from '@/models/User';

const UserHomeScreen = () => {
  // Get authenticated user from AsyncStorage
  const { data: authenticatedUser, isLoading: authLoading, error: authError } = useAuthenticatedUser();
  const userId = (authenticatedUser as User | null)?.id || null;

  // Fetch user profile data for max_hours
  const { data: userProfile, isLoading: userLoading } = useUser(userId);
  
  // Fetch weekly data for progress bar
  const { data: weeklyData, isLoading: weeklyLoading } = useWeeklyData(userId);
  
  // Fetch active shift for timer and clock button state
  const { data: activeShift, isLoading: activeShiftLoading } = useActiveShift(userId);
  
 
  const clockInMutation = useClockIn();

  // Timer hook for elapsed time display
  const { formattedTime } = useTimer({
    isActive: !!activeShift,
    startTime: (activeShift as TimeEntry | null)?.clockIn,
  });

  const [description, setDescription] = useState('');
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const maxWeeklyHours = (userProfile as User | null)?.max_hours || 10;
  const isClockedIn = !!activeShift && (activeShift as TimeEntry).isClockedIn === 1;
  const weeklySubmittedHours = weeklyData?.totalHours || 0;
  const weeklyPercentage = (weeklySubmittedHours / maxWeeklyHours) * 100;
  const weekRangeLabel = weeklyData?.weekLabel || '';
  const loading = authLoading || userLoading || weeklyLoading || activeShiftLoading;

  // Format clock in time for display
  const formattedClockIn = (activeShift as TimeEntry | null)?.clockIn 
    ? new Date((activeShift as TimeEntry).clockIn).toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : '';


  // Handle clock out modal confirmation
  const handleConfirmClockOut = async () => {
    setIsClockOutModalVisible(false);
  };

  // Handle clock button press (clock in or show clock out modal)
  const handleClockButtonPress = async () => {
    // Early validation - user must be authenticated
    if (!userId) {
      Alert.alert('Authentication Error', 'Please log in again to continue.');
      return;
    }

    if (isClockedIn) {
      // User is already clocked in - show clock out modal
      setIsClockOutModalVisible(true);
    } else {
      // User wants to clock in - create new time entry
      try {
        console.log(`[UserHomeScreen] Starting clock in for user: ${userId}`);
        await clockInMutation.mutateAsync(userId);
        console.log('[UserHomeScreen] Clock in completed successfully');
      } catch (error) {
        console.error('[UserHomeScreen] Clock in failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        Alert.alert('Clock In Failed', `Unable to clock in: ${errorMessage}`);
      }
    }
  };

  // Show loading state while data is being fetched
  if (loading) {
    return (
      <View style={homeStyles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // Show error state if authentication fails
  if (authError) {
    return (
      <View style={homeStyles.errorContainer}>
        <Text style={homeStyles.errorText}>
          Authentication Error: Please log in again
        </Text>
      </View>
    );
  }

  // Show error if no user is found
  if (!userId) {
    return (
      <View style={homeStyles.errorContainer}>
        <Text style={homeStyles.errorText}>No user found. Please log in.</Text>
      </View>
    );
  }

  return (
    <View style={homeStyles.container}>
      {/* Weekly Progress Card */}
      <View style={homeStyles.progressCard}>
        <Text style={homeStyles.cardTitle}>Weekly Progress</Text>
        <Text style={homeStyles.cardSubtext}>{weekRangeLabel}</Text>
        
        {/* Max Hours Warning */}
        {weeklySubmittedHours > maxWeeklyHours && (
          <Text style={homeStyles.exceededText}>
            You've exceeded maximum weekly hours
          </Text>
        )}

        {/* Progress Bar */}
        <View style={homeStyles.progressBar}>
          <View 
            style={[
              homeStyles.progressBarFill, 
              {
                width: `${Math.min(weeklyPercentage, 100)}%`,
                backgroundColor: weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a',
              }
            ]} 
          />
        </View>

        {/* Hours Text  */}
        <View style={homeStyles.progressTextContainer}>
          <Text style={homeStyles.progressText}>
            <Text style={{ 
              color: weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a' 
            }}>
              {weeklySubmittedHours.toFixed(1)}
            </Text>
            /{maxWeeklyHours} hours
          </Text>
        </View>
      </View>

      {/* Main Clock In Section */}
      <View style={homeStyles.clockCard}>
        <View style={homeStyles.clockCardContainer}>
          {/* Timer */}
          <View>
            <Text style={homeStyles.progressTimer}>{formattedTime}</Text>
          </View>

          {/* Clock in date information */}
          {isClockedIn && (
            <View>
              <Text style={homeStyles.clockedInTime}>
                Clocked in at: {formattedClockIn}
              </Text>
            </View>
          )}

          {/* Clock In/Out Button */}
          <Pressable
            disabled={clockInMutation.isPending}
            style={[
              homeStyles.clockButton,
              {
                backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6',
                opacity: clockInMutation.isPending ? 0.7 : 1,
              }
            ]}
            onPress={handleClockButtonPress}
          >
            <Text style={homeStyles.clockButtonText}>
              {isClockedIn ? 'Clock Out' : 'Clock In'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Modals */}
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
        activeShift={activeShift as TimeEntry | null}
      />
    </View>
  );
};

export default UserHomeScreen;
