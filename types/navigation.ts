import { TimeEntry } from '../models/TimeEntry';

export type RootStackParamList = {
  pendingShifts: {
    shiftId?: string;
  };
  manager: undefined;
  // Add other screens here as needed
};

// Expo Router types
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
} 