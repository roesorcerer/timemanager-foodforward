import { Platform, StyleSheet } from 'react-native';

export const WebStyles = StyleSheet.create({
  // Layout containers
  webContainer: {
    flex: 1,
    ...Platform.select({
      web: {
        maxWidth: 1400,
        width: '100%',
        alignSelf: 'center',
      }
    })
  },
  
  // Cards
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  
  cardSmall: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  
  // Typography
  heading1: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  
  heading2: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  
  heading3: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  
  bodyText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  
  bodyTextSmall: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  
  // Buttons
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer' as any,
      }
    })
  },
  
  buttonSecondary: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer' as any,
      }
    })
  },
  
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  
  // Grid layouts
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    ...Platform.select({
      web: {
        gap: 24,
      },
      default: {
        justifyContent: 'space-between',
      }
    })
  },
  
  gridItem2: {
    ...Platform.select({
      web: {
        flex: 1,
        minWidth: 300,
      },
      default: {
        width: '48%',
        marginBottom: 16,
      }
    })
  },
  
  gridItem3: {
    ...Platform.select({
      web: {
        flex: 1,
        minWidth: 250,
      },
      default: {
        width: '31%',
        marginBottom: 16,
      }
    })
  },
  
  gridItem4: {
    ...Platform.select({
      web: {
        flex: 1,
        minWidth: 200,
      },
      default: {
        width: '48%',
        marginBottom: 16,
      }
    })
  },
  
  // Tables
  table: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  
  tableHeaderCell: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    ...Platform.select({
      web: {
        ':hover': {
          backgroundColor: '#f8fafc',
        }
      }
    })
  },
  
  tableCell: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
  },
  
  // Status badges
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  
  statusBadgeSuccess: {
    backgroundColor: '#d1fae5',
  },
  
  statusBadgeWarning: {
    backgroundColor: '#fef3c7',
  },
  
  statusBadgeError: {
    backgroundColor: '#fee2e2',
  },
  
  statusBadgeInfo: {
    backgroundColor: '#dbeafe',
  },
  
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  statusTextSuccess: {
    color: '#065f46',
  },
  
  statusTextWarning: {
    color: '#92400e',
  },
  
  statusTextError: {
    color: '#991b1b',
  },
  
  statusTextInfo: {
    color: '#1e40af',
  },
  
  // Spacing utilities
  mt4: { marginTop: 16 },
  mt6: { marginTop: 24 },
  mt8: { marginTop: 32 },
  mb4: { marginBottom: 16 },
  mb6: { marginBottom: 24 },
  mb8: { marginBottom: 32 },
  
  // Responsive breakpoints (for web)
  mobile: {
    ...Platform.select({
      web: {
        '@media (max-width: 767px)': {
          display: 'block' as any,
        }
      }
    })
  },
  
  tablet: {
    ...Platform.select({
      web: {
        '@media (min-width: 768px) and (max-width: 1023px)': {
          display: 'block' as any,
        }
      }
    })
  },
  
  desktop: {
    ...Platform.select({
      web: {
        '@media (min-width: 1024px)': {
          display: 'block' as any,
        }
      }
    })
  },
});

export const WebColors = {
  primary: '#3b82f6',
  secondary: '#6b7280',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  
  blue50: '#eff6ff',
  blue100: '#dbeafe',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  
  green50: '#f0fdf4',
  green100: '#dcfce7',
  green500: '#22c55e',
  green600: '#16a34a',
  
  yellow50: '#fefce8',
  yellow100: '#fef3c7',
  yellow500: '#eab308',
  yellow600: '#ca8a04',
  
  red50: '#fef2f2',
  red100: '#fee2e2',
  red500: '#ef4444',
  red600: '#dc2626',
};

export default WebStyles;