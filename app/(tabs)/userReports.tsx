// app/(tabs)/userReports.tsx
import React from 'react';
import { View } from 'react-native';
import UserReportsScreen from '../../screens/employee/UserReportsScreen';

const UserReportScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <UserReportsScreen />
    </View>
  );
};

export default UserReportScreen;
