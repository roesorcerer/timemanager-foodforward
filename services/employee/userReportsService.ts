import api from '../api'



export const fetchEntries = async (startDate: Date, endDate: Date, userId: string) => {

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
