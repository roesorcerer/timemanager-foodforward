import { TimeEntry } from "../../models/TimeEntry"


export const clockIn = async (_clockInTime: Date, _uid: string) => {

    if (!_clockInTime) {
      console.log("missing clock-in time to clock-in");
    }

    const timeEntry: TimeEntry = {
        clockIn: _clockInTime,
        userId: "2", // From props
        approved: false
    };

    // const shiftId = await calldatabase(timeEntry)
    const shiftId = "123"

    return shiftId;
};


export const clockOut = async (shiftId: string,
                               clockInTime: Date,
                               clockOutTime: Date, 
                               taskId: string | [],
                               uid: string) => {
    
    if (!clockInTime) {
        console.log("missing clock-out time to clock-out");
    };
    if (!clockOutTime) {
        console.log("missing clock-out time to clock-out");
    };
    if (!shiftId) {
        console.log("missing shiftId to clock-out");
    };
    if (!taskId) {
        console.log("missing taskId to clock-out");
    }

    const durationInSeconds = Math.floor((clockOutTime.getTime() - clockInTime.getTime()) / 1000);

    const timeEntry: TimeEntry = {
        shiftId: shiftId,
        clockOut: clockOutTime,
        clockIn: clockInTime,
        userId: uid,
        taskId: taskId,
        duration: durationInSeconds
    };

    // call update_database(timeEntry)

    return true;
};



