import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Dimensions,
  SafeAreaView
} from 'react-native';
import WebSidebar from './WebSidebar';
import WebTopBar from './WebTopBar';

interface WebAdminLayoutProps {
  children: React.ReactNode;
}

const WebAdminLayout: React.FC<WebAdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [screenWidth, setScreenWidth] = useState(
    Platform.OS === 'web' && typeof window !== 'undefined' 
      ? window.innerWidth 
      : Dimensions.get('window').width
  );

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const handleResize = () => {
        const newWidth = window.innerWidth;
        setScreenWidth(newWidth);
        
        // Auto-open sidebar on desktop
        if (newWidth >= 1024) {
          setSidebarOpen(true);
        } else if (newWidth < 768) {
          setSidebarOpen(false);
        }
      };

      // Set initial state
      handleResize();

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const isDesktop = screenWidth >= 1024;
  const isTablet = screenWidth >= 768 && screenWidth < 1024;
  const isMobile = screenWidth < 768;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.layout}>
        {/* Sidebar */}
        <WebSidebar 
          isOpen={sidebarOpen} 
          onToggle={toggleSidebar}
        />

        {/* Main Content Area */}
        <View 
          style={[
            styles.mainContent,
            isDesktop && sidebarOpen && styles.mainContentWithSidebar,
            isTablet && styles.mainContentTablet,
            isMobile && styles.mainContentMobile
          ]}
        >
          {/* Top Bar */}
          <WebTopBar 
            onMenuPress={toggleSidebar}
            showMenuButton={!isDesktop || !sidebarOpen}
          />

          {/* Page Content */}
          <View style={styles.pageContent}>
            {children}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  layout: {
    flex: 1,
    flexDirection: 'row',
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#f8fafc',
    ...Platform.select({
      web: {
        minHeight: '100vh',
      }
    })
  },
  mainContentWithSidebar: {
    ...Platform.select({
      web: {
        marginLeft: 280,
      }
    })
  },
  mainContentTablet: {
    // Tablet specific styles if needed
  },
  mainContentMobile: {
    // Mobile specific styles if needed
  },
  pageContent: {
    flex: 1,
    padding: 24,
    ...Platform.select({
      web: {
        maxWidth: 1400,
        width: '100%',
        alignSelf: 'center',
      }
    })
  },
});

export default WebAdminLayout;