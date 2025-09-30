//moved to interface 
export interface RejectShiftModalProps {
    visible: boolean;
    onClose: () => void;
    employeeName: string;
    shiftDetails: {
      clockOutDate: string;
      clockInTime: string;
      clockOutTime: string;
      tasks: string;
      description: string;
    };
  
    onReject: (reason: string) => void;
  }