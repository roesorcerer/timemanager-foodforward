import { TimeEntry } from '@/models/TimeEntry';
import { Task } from '../../models/Task'
import api from '../api';



export const fetchAllTimeEntries = async () => {
  const res = await api.get('/time/entries'); 
  return res.data;
};

export const clockInUser = async (userId: string, cinTime: Date) => {
  const cinTime_str = cinTime.toISOString();
  
  const res = await api.post('/time/createtime', {
    userId,
    clockInTime: cinTime_str,
  });
  return res.data;
};

export const clockOutUser = async (userId: string, 
                                   shiftId: string, 
                                   coutTime: Date,
                                   taskId: string,
                                   description: string) => {

const coutTime_str = coutTime.toISOString();
  
const res = await api.post('/time/updatetime', {
    userId,
    shiftId,
    clockOutTime: coutTime_str,
    taskId,
    description
  });
  return res.data;
};

export const createManualEntry = async (entry: TimeEntry) => {
    
    try {
        const res = await api.post('/time/createtime', {
            userId: entry.userId,
            clockInTime: entry.clockIn,
          });
        
        const entryId = res.data.entry.id;
        console.log(`manual entry id: ${entryId}`);
    
        const res2 = await api.post('/time/updatetime', {
            userId: entry.userId,
            shiftId: entryId,
            clockOutTime: entry.clockOut,
            taskId: entry.taskId,
            description: entry.description
          });

        return res2.data;
    }
    catch (err) {
        throw err;
    }
    
};

export const getTasks = async() => {

    try {
        const res = await api.get<{ message: string; tasks: Task[] }>('/tasks');
        return res.data.tasks;
    } 
    catch (err) {
        throw err;
    }

};

export const updateEntry = async(entry: TimeEntry) => {

  try {
    const res = await api.post(`/time/timeentries/${entry.id}`, entry );
    return res;
  } catch (err) {
    console.log(`error occured updating entry: ${err}`);
    throw err;
  }
  


};

