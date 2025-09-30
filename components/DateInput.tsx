import React from 'react';
import { Platform, View, Text, Pressable } from 'react-native';
import DatePicker from 'react-native-date-picker';
import DatePickerWeb from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import styles from './DatePicker.module.css';
import ReactDOM from 'react-dom';


type Props = {
  label: string;
  date: Date;
  setDate: (date: Date) => void;
};

const DateInput = ({ label, date, setDate }: Props) => {
  const [open, setOpen] = React.useState(false);

  if (Platform.OS === 'web') {
    return (
      <View className="relative z-10 overflow-visible mb-4 w-full">
        <Text className="text-base font-semibold text-gray-800 mb-1">{label}</Text>
        <DatePickerWeb
          selected={date}
          onChange={(d: Date | null) => d && setDate(d)}
          dateFormat="MM/dd/yyyy"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
          popperContainer={({ children }) => {
          return ReactDOM.createPortal(
            <div className="absolute z-[9999]">{children}</div>,
            document.body
    );
  }}
/>
      </View>
    );
  }

  return (
    <View className="mb-4 w-full">
      <Text className="text-base font-semibold text-gray-800 mb-1">{label}</Text>
      <Pressable
        className="bg-gray-100 px-3 py-2 rounded-lg border border-gray-300"
        onPress={() => setOpen(true)}
      >
        <Text className="text-base text-gray-700">{date.toDateString()}</Text>
      </Pressable>
      <DatePicker
        modal
        open={open}
        date={date}
        mode="date"
        onConfirm={(selectedDate) => {
          setOpen(false);
          setDate(selectedDate);
        }}
        onCancel={() => setOpen(false)}
      />
    </View>
  );
};

export default DateInput;
