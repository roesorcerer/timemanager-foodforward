import { User } from 'firebase/auth';
import { Task } from '../../models/Task'
import api from '../api'


const userId = '123';

export const fetchEntries = async (startDate: Date, endDate: Date, userId: User) => {

    try {
        const response = await api.get(`time/entries/user/${userId}`);
        console.log("entries receieved");
        const entries = response.data.entries;
        return filterEntriesByDateRange(entries, startDate, endDate);
    }
    catch (err) {
        throw err;
    }

  };

  const filterEntriesByDateRange = (entries: any[],
                                    startDate: Date,
                                    endDate: Date) => {
    return entries.filter(entry => {
      const clockInDate = new Date(entry.clockIn);
      return clockInDate >= startDate && clockInDate <= endDate;
    });
  };


  /*

  return ([
    {
        "shiftId": "1ac3f543-cdce-46be-9db1-93be8be3b410",
        "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
        "type": "clock-in",
        "timestamp": "2025-04-08T00:57:53.470Z",
        "clockIn": "2025-04-08T00:57:53.470Z",
        "clockOut": "2025-04-08T00:58:09.684Z",
        "duration": 120,
        "tasks": ["bruh"],
        "description": "my descriptio",
        "status": "pending"
    },
    {
        "shiftId": "a3abff98-071c-4dc4-8b08-04cdf6c97780",
        "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
        "type": "clock-in",
        "timestamp": "2025-04-08T01:55:17.147Z",
        "clockIn": "2025-04-08T01:55:17.147Z",
        "clockOut": "2025-04-08T01:55:18.979Z",
        "duration": 3600,
        "tasks": [],
        "description": "na",
        "status": "approved"
    },
    {
        "shiftId": "06605d3f-7f69-43ff-83fd-35801992f9f9",
        "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
        "type": "clock-in",
        "timestamp": "2025-04-08T01:55:19.773Z",
        "clockIn": "2025-04-08T01:55:19.773Z",
        "clockOut": "2025-04-08T01:55:21.334Z",
        "duration": 3600,
        "tasks": ["cooking", "cleaning"],
        "description": "",
        "status": "rejected"
    }
    ]);

  */