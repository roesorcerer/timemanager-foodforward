//Moved into interface 
export interface ApproveShiftModalProps {
    visible: boolean;
    onClose: () => void;
    employeeName: string;
    shiftDetails: {
      clockOutDate: string;
      clockInTime: string;
      clockOutTime: string;
      tasks: string;
      description: string;
    }
    onAccept: () => void;
}