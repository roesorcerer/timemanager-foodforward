// screens/ManagerHomeScreen.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView , ScrollView} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Header from '@/components/Header';
import DatabaseService from '../database/databaseService';
//import { JsonDatabase, AppData } from '../database/JsonDatabase';

import mockData from '../json(manager)/data.json';



const ManagerHomeScreen = () => {
  // Extracting recent shifts (limit to 3)
  const recentShifts = mockData.shifts.slice(0, 3).map((shift) => {
    const employee = mockData.employees.find(
      (employee) => employee.id == shift.employee_id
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
      <ScrollView className="flex-1 bg-[#eef3f9]">
        <View className="px-4 py-6">
          {/* Header */}
          <View className="mb-6">
            <Text className="text-2xl font-semibold text-gray-800 text-center">
              FoodForward Manager
            </Text>
            <Text className="text-center text-gray-600 mt-1">
              Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
          </View>

          {/* Top Action Buttons */}
          <View className="flex-row space-x-3 mb-6">
            <TouchableOpacity 
              className="flex-1 bg-[#3b82f6] py-3 rounded-lg items-center"
              onPress={handleReportsPress}
            >
              <Text className="text-white font-medium">Reports</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 bg-gray-500 py-3 rounded-lg items-center"
              onPress={handleApprovedPress}
            >
              <Text className="text-white font-medium">Approved</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Shifts Section */}
          <View className="bg-white rounded-lg px-5 py-4 mb-6 shadow-md">
            <Text className="text-lg font-medium text-gray-800 mb-1">Recent Shifts Worked</Text>
            <Text className="text-sm text-gray-600 mb-4">Employees Recently Clocked In & Out</Text>

            {/* Employee List */}
            {recentShifts.map((shift) => (
              <View key={shift.id} className="flex-row items-center py-3 border-b border-gray-200">
                {/* Employee Icon */}
                <View className="mr-3">
                  <FontAwesome5 name="user-circle" size={36} color="#4b5563" />
                </View>

                {/* Employee Info */}
                <View className="flex-1">
                  <Text className="font-bold text-gray-800">{shift.name}</Text>
                  <Text className="text-sm text-gray-600">{shift.hours}</Text>
                </View>

                {/* Action Buttons */}
                <View className="flex-row space-x-2">
                  <TouchableOpacity className="bg-gray-200 p-2 rounded-md">
                    <FontAwesome5 name="calendar-check" size={14} color="#4b5563" />
                  </TouchableOpacity>
                  <TouchableOpacity className="bg-gray-200 p-2 rounded-md">
                    <FontAwesome5 name="user" size={14} color="#4b5563" />
                  </TouchableOpacity>
                  <TouchableOpacity className="bg-gray-200 p-2 rounded-md">
                    <FontAwesome5 name="ellipsis-h" size={14} color="#4b5563" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* Management Action Cards - 2x2 Grid */}
          <Text className="text-lg font-medium text-gray-800 mb-3">Management Actions</Text>
          
          <View className="flex-row space-x-3 mb-3">
            {/* View/Edit Tasks Card */}
            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <View className="items-center mb-2">
                <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                  <FontAwesome5 name="tasks" size={16} color="#fff" />
                </View>
                <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>
                  View/Edit Tasks
                </Text>
              </View>
              <TouchableOpacity 
                className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
                onPress={handleApprovedPress}
              >
                <Text className="text-white text-xs font-medium">Open</Text>
              </TouchableOpacity>
            </View>

            {/* Generate Report Card */}
            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <View className="items-center mb-2">
                <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                  <FontAwesome5 name="file-alt" size={16} color="#fff" />
                </View>
                <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>
                  Generate Reports
                </Text>
              </View>
              <TouchableOpacity 
                className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
                onPress={handleApprovedPress}
              >
                <Text className="text-white text-xs font-medium">Open</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="flex-row space-x-3 mb-6">
            {/* Employee Hours Card */}
            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <View className="items-center mb-2">
                <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                  <FontAwesome5 name="clock" size={16} color="#fff" />
                </View>
                <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>
                  Employee Hours
                </Text>
              </View>
              <TouchableOpacity 
                className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
                onPress={handleApprovedPress}
              >
                <Text className="text-white text-xs font-medium">Open</Text>
              </TouchableOpacity>
            </View>

            {/* Register/Remove Employees Card */}
            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <View className="items-center mb-2">
                <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                  <FontAwesome5 name="user-plus" size={16} color="#fff" />
                </View>
                <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>
                  Manage Employees
                </Text>
              </View>
              <TouchableOpacity 
                className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
                onPress={handleApprovedPress}
              >
                <Text className="text-white text-xs font-medium">Open</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
};


  
  
  export default ManagerHomeScreen;
  
