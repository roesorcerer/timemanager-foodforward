// screens/PendingShiftsScreen.tsx
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import Screen from '../components/Screen';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';

import mockData from '../json(manager)/data.json';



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

const PendingShiftsScreen = () => {
    return (
        <Screen>       
        {/* Main Card */}
      {/* App Title */}
      <View style={styles.appTitleContainer}>
        <Text style={styles.appTitle}>FoodForward</Text>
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
  </Screen>
  
    );

}

const styles = StyleSheet.create({
  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },

  appTitle: {
    fontSize: 36,
    fontWeight: Fonts.weightBold,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
    lineHeight: 100,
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

    smallButton: {
        backgroundColor: '#e9ecef', // Light grey for small buttons
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 4,
      },

})


export default PendingShiftsScreen;