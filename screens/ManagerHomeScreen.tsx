// screens/ManagerHomeScreen.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Header from '@/components/Header';
import DatabaseService from '../database/databaseService';
import { JsonDatabase, AppData } from '../database/JsonDatabase';

import mockData from '../json(manager)/data.json';



const ManagerHomeScreen = () => {
  // Extracting recent shifts (limit to 3)
  const recentShifts = mockData.shifts.slice(0, 3).map((shift) => {
    const employee = mockData.employees.find(
      (employee) => employee.id === shift.employee_id
    );
    
    return {
      id: shift.id,
      name: employee ? employee.name : "Unknown",
      hours: `${employee?.hours_worked_this_week || 0}/${employee?.max_hours_per_week || 0} Hours`,
    };
  });

  // Navigation placeholders
  const handleReportsPress = () => {
    router.push('/(tabs)/manager');
  };

  const handleApprovedPress = () => {
    router.push('/(tabs)/manager');
  };

  const handleBottomButtonPress = () => {
    router.push('/(tabs)/manager');
  };

  

  

  return (
    <Screen>
        {/* Main Card */}
      {/* App Title */}
      <View style={styles.appTitleContainer}>
        <FontAwesome5 name="home" size={20} color={Colors.light.text} style={styles.homeIcon} />
        <Text style={styles.appTitle}>FoodForward</Text>
        <Text style={styles.appSubtitle}>TimeManager</Text>
      </View>

      {/* Top Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.clockButton} onPress={handleReportsPress}>
          <Text style={styles.buttonText}>Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reportButton} onPress={handleApprovedPress}>
          <Text style={styles.buttonText}>Approved</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Shifts Section */}
      <View style={styles.shiftContainer}>
        <Text style={styles.shiftTitle}>Recent Shifts Worked</Text>
        <Text style={styles.shiftSubtitle}>Employees Recently Clocked In & Out</Text>

        {/* Employee List */}
        {recentShifts.map((shift) => (
            <View key={shift.id} style={styles.employeeRow}>
              {/* Employee Profile Picture */}
              <View style={styles.profilePicture}>
                <FontAwesome5 name="user-circle" size={40} />
              </View>


              {/* Employee Info */}
              <View style={styles.employeeInfo}>
                <Text style={styles.employeeName}>{shift.name}</Text>
                <Text style={styles.employeeHours}>{shift.hours}</Text>
              </View>


              {/* Action Buttons */}
              <View style={styles.actionButtonsRow}>
                <TouchableOpacity style={styles.smallButton}>
                  <FontAwesome5 name="calendar-check" size={16} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.smallButton}>
                  <FontAwesome5 name="user" size={16} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.smallButton}>
                  <FontAwesome5 name="ellipsis-h" size={16} color="#333" />
                </TouchableOpacity>
              </View>
            </View>
          ))}

      </View>

      {/* Bottom Buttons*/}
      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={styles.bottomButton}
          onPress={handleApprovedPress}
        >
          <View style={styles.iconCircle}>
            <FontAwesome5 name="tasks" size={20} color="#fff" />
          </View>
          <Text style={styles.bottomButtonTitle}>View/Edit Tasks</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomButton}
          onPress={handleApprovedPress}
        >
          <View style={styles.iconCircle}>
            <FontAwesome5 name="file-alt" size={20} color="#fff" />
          </View>
          <Text style={styles.bottomButtonTitle}>Generate Employee Report</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomButton}
          onPress={handleApprovedPress}
        >
          <View style={styles.iconCircle}>
            <FontAwesome5 name="clock" size={20} color="#fff" />
          </View>
          <Text style={styles.bottomButtonTitle}>Employee Hours</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomButton}
          onPress={handleApprovedPress}
        >
          <View style={styles.iconCircle}>
            <FontAwesome5 name="user-plus" size={20} color="#fff" />
          </View>
          <Text style={styles.bottomButtonTitle}>Register/Remove Employees</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#333', // Dark header as shown in your design
  },

  menuButton: {
    padding: 8,
  },

  menuText: {
    color: '#fff',
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },

  greeting: {
    color: '#fff',
    fontSize: 16,
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },

  profileButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },

  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 12,
    padding: 20,
    // Add shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },

  homeIcon: {
    marginRight: 8,
  },

  appTitle: {
    fontSize: Fonts.sizeMedium,
    fontWeight: Fonts.weightBold,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },

  appSubtitle: {
    fontSize: 16,
    color: Colors.light.secondaryText,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: Fonts.primary,
  },

  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  clockButton: {
    backgroundColor: Colors.light.buttonPrimary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },

  reportButton: {
    backgroundColor: '#6c757d', // Grey as shown in your design
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },

  buttonText: {
    color: Colors.light.buttonText,
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },

  shiftContainer: {
    marginBottom: 20,
  },

  shiftTitle: {
    fontSize: 16,
    fontWeight: Fonts.weightBold,
    marginBottom: 4,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },

  shiftDate: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    marginBottom: 10,
    fontFamily: Fonts.primary,
  },
 
  weekRange: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    marginBottom: 6,
    fontFamily: Fonts.primary,
  },

  progressContainer: {
    height: 10,
    backgroundColor: '#e9ecef', // Light grey progress background
    borderRadius: 5,
    marginBottom: 6,
    overflow: 'hidden',
  },

  progressBar: {
    height: '100%',
    backgroundColor: '#ffc107', // Yellow progress bar as in your design
  },

  hoursText: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    fontFamily: Fonts.primary,
  },

  bottomButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bottomButton: {
    backgroundColor: Colors.light.background, // Light background for button cards
    padding: 12,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6c5ce7', // Purple circle for icons
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  bottomButtonTitle: {
    fontSize: 16,
    fontWeight: Fonts.weightBold,
    marginBottom: 4,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },

  bottomButtonSubtitle: {
    fontSize: 12,
    color: Colors.light.secondaryText,
    marginBottom: 8,
    fontFamily: Fonts.primary,
  },
  smallButton: {
    backgroundColor: '#e9ecef', // Light grey for small buttons
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },

  smallButtonText: {
    fontSize: 10,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },

  shiftSubtitle: {
    fontSize: Fonts.sizeSmall,
    color: Colors.light.secondaryText,
    marginBottom: 10,
    fontFamily: Fonts.primary,
  },
  employeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor:'#ccc',
},
profilePicture:{
    marginRight: 10,
    borderRadius: 20,
  },
  employeeInfo: {
    flexGrow: 1,
  },
  employeeName: {
    fontSize: Fonts.sizeMedium,
    fontWeight: Fonts.weightBold,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },
  employeeHours: {
    fontSize: Fonts.sizeSmall,
    color: Colors.light.secondaryText,
    fontFamily: Fonts.primary,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent:'space-between',
    width:"25%"
   
    },
  });

  
  
  export default ManagerHomeScreen;
  
