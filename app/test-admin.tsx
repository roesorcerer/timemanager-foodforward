import React from 'react';
import { View, Text, Platform } from 'react-native';
import WebAdminLayout from '../components/admin/WebAdminLayout';

const TestAdmin = () => {
  if (Platform.OS !== 'web') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Web admin layout test - use web browser</Text>
      </View>
    );
  }

  return (
    <WebAdminLayout>
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold' }}>
          Admin Dashboard Test
        </Text>
        <Text style={{ marginTop: 10 }}>
          If you can see this, the WebAdminLayout is working correctly!
        </Text>
      </View>
    </WebAdminLayout>
  );
};

export default TestAdmin;