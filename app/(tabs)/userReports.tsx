// app/(tabs)/userReports.tsx
import React from 'react';
import { View, Text } from 'react-native';
import UserReportsPage from '../../screens/employee/UserReportsScreen';

const UserReportScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <UserReportsPage />
    </View>
  );
};

export default UserReportScreen;
