// app/(tabs)/userReports.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { auth } from '../../config/firebase';
import { API_URL } from '@/config/env';
import { useUserInfo } from '@/hooks/useUserInfo';
import { format, differenceInCalendarDays, addDays } from 'date-fns';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import Screen from '@/components/Screen';
import PieChart from 'react-native-expo-pie-chart';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function UserReports() {
  const router = useRouter();
  const userId = auth.currentUser?.uid ?? '';

  // fetch name + avatar + weeklyLimit
  const { userInfo, loading: userLoading } = useUserInfo(userId);

  // two‑week window defaults
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d;
  });
  const [endDate, setEndDate] = useState(new Date());

  // fetched entries
  const [entries, setEntries] = useState<any[]>([]);

  // which day is “selected” (for highlight)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // load entries whenever window changes
  useEffect(() => {
    if (!userId) return;
    (async () => {
      try {
        const res = await fetch(
          `${API_URL}/time/entries/user/${userId}` +
            `?start=${startDate.toISOString()}` +
            `&end=${endDate.toISOString()}`
        );
        if (!res.ok) throw new Error('Fetch failed');
        const json = await res.json();
        setEntries(json.entries || []);
      } catch (e) {
        console.error('Error loading user reports', e);
      }
    })();
  }, [userId, startDate, endDate]);

  // WEEK HEADER text
  const weekHeader = `Week of: ${format(startDate, 'MMMM do')} to ${format(
    endDate,
    'MMMM do'
  )}`;

  // build array of all days in window
  const dayList = useMemo(() => {
    const days = [];
    const total = differenceInCalendarDays(endDate, startDate) + 1;
    for (let i = 0; i < total; i++) {
      days.push(addDays(startDate, i));
    }
    return days;
  }, [startDate, endDate]);

  // group entries by calendar date
  const grouped = useMemo(() => {
    const byDate: Record<string, any[]> = {};
    entries.forEach((e) => {
      if (!e.clockOut) return; // skip open‑ended
      const dayKey = format(new Date(e.clockOut), 'yyyy-MM-dd');
      if (!byDate[dayKey]) byDate[dayKey] = [];
      byDate[dayKey].push(e);
    });
    return byDate;
  }, [entries]);

  // total hours in window
  const totalHours = useMemo(() => {
    return entries.reduce((sum, e) => sum + (e.duration || 0) / 3600, 0);
  }, [entries]);

  if (userLoading) {
    return (
      <View style={styles.loader}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.menuPill}>
            <Text style={styles.menuText}>Menu</Text>
          </TouchableOpacity>
          <Text style={styles.title}>FoodForward</Text>
         
        </View>

        {/* Week range */}
        <Text style={styles.weekRange}>{weekHeader}</Text>

  {/* DATE SCROLLER */}
  <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateScrollerCenter}
        >
          {/* left arrow */}
          <Ionicons
            key="arrow-back"
            name="chevron-back"
            size={24}
            color="#1F4A72"
            onPress={() => {
              setStartDate(d => addDays(d, -7));
              setEndDate(d => addDays(d, -7));
              setSelectedDate(d => addDays(d, -7));
            }}
          />

          {dayList.map(d => {
            const id = format(d, "yyyy-MM-dd");
            const isSelected = id === format(selectedDate, "yyyy-MM-dd");
            return (
              <TouchableOpacity
                key={id}
                onPress={() => setSelectedDate(d)}
                style={[
                  styles.dayCircle,
                  isSelected && styles.dayCircleSelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isSelected && styles.dayTextSelected,
                  ]}
                >
                  {format(d, "d")}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* right arrow */}
          <Ionicons
            key="arrow-forward"
            name="chevron-forward"
            size={24}
            color="#1F4A72"
            onPress={() => {
              setStartDate(d => addDays(d, 7));
              setEndDate(d => addDays(d, 7));
              setSelectedDate(d => addDays(d, 7));
            }}
          />
        </ScrollView>


        <View style={styles.summaryCard}>
  {/* Left: total hours */}
  <View style={styles.summaryText}>
    <Text>Total Hours</Text>
    <Text style={styles.totalHours}>
      {totalHours.toFixed(0)}/{userInfo?.weeklyLimit ?? 0} Hours
    </Text>
  </View>

  {/* Middle: generate button */}
  <TouchableOpacity style={styles.generateButton}>
    <Text style={styles.generateButtonText}>Generate Report</Text>
  </TouchableOpacity>

  {/* Right: pie chart */}
  <PieChart
    data={[
      { key: 'Prep',   count: 4, color: '#f97316' },
      { key: 'Serve',  count: 3, color: '#dc2626' },
      { key: 'Clean',  count: 3, color: '#6b7280' },
    ]}
    length={100}
    rotation={-90}                           // default rotation
    zeroTotalCircleColor="#F1F6F9"           // default zero‑data color
    containerProps={{ style: { width: 100, height: 100 } }}
    svgProps={{}}
    gProps={{}}
    circleProps={{}}
  />
</View>

        {/* DAILY ENTRIES */}
        <Text style={styles.sectionTitle}>Daily Entries</Text>
        <FlatList
          data={Object.keys(grouped).sort().reverse()}
          keyExtractor={(key) => key}
          renderItem={({ item: dayKey }) => {
            const dayEntries = grouped[dayKey]!;
            const dateLabel = format(new Date(dayKey), 'MMMM dd, yyyy');
            return (
              <View style={styles.dayBlock}>
                <Text style={styles.dayHeading}>{dateLabel}</Text>
                {dayEntries.map((e) => (
                  <View key={e.shiftId} style={styles.entryRow}>
                    <View style={styles.entryLeft}>
                      <View style={styles.statusRow}>
                        <FontAwesome5
                          name="utensils"
                          size={16}
                          color="#1F4A72"
                        />
                        <View style={styles.pillApproved}>
                          <Text style={styles.pillText}>Approved</Text>
                        </View>
                      </View>
                      <Text style={styles.taskLabel}>Task Performed</Text>
                      <Text style={styles.taskName}>
                        {e.description || '—'}
                      </Text>
                    </View>
                    <View style={styles.entryRight}>
                      <Text style={styles.hoursLabel}>Hours</Text>
                      <Text style={styles.hoursValue}>
                        {(e.duration / 3600).toFixed(0)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20 }}>
              No entries found in this range.
            </Text>
          }
        />

        {/* BACK BUTTON */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#eef3f9' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuPill: {
    backgroundColor: '#1F4A72',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  menuText: { color: '#fff', fontSize: 16 },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F4A72',
  },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ccc',
  },

  dateScrollerCenter: {
    flexGrow: 1,               // let contentContainer fill available width
    flexDirection: "row",      // row of arrows + days
    justifyContent: "center",  // center them horizontally
    alignItems: "center",
    paddingVertical: 8,
  },

  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleSelected: {
    backgroundColor: '#ccdbe8',
  },
  dayText: {
    color: '#333',
  },
  dayTextSelected: {
    fontWeight: 'bold',
    color: '#1F4A72',
  },

  /* Week range */
  weekRange: { textAlign: 'center', marginBottom: 8 },

  /* Date scroller */
  dateScroller: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  dateSelectorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",    // <-- centers arrows + scrollview as a group
    marginVertical: 8,
  },
  dateScrollerInner: {
    paddingHorizontal: 8,
    alignItems: "center",
  },


  /* Summary */

  summaryText: { flex: 1 },
  totalHours: { color: '#f97316', fontWeight: 'bold', fontSize: 18 },
  generateButton: {
    backgroundColor: '#cde4b3',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  piePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ddd',
    marginLeft: 12,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#fff7df',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },


  generateButtonText: {
    fontSize: 14,
    color: '#1f2937',
  },
  pieChart: {
    width: 100,
    height: 100,
  },

  /* Daily entries */
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  dayBlock: {
    backgroundColor: '#fff5e5',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  dayHeading: { fontWeight: 'bold', marginBottom: 8, fontSize: 16 },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  entryLeft: { flex: 1, paddingRight: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  pillApproved: {
    backgroundColor: '#cde4b3',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 6,
  },
  pillText: { fontSize: 12 },
  taskLabel: { fontStyle: 'italic', fontSize: 12 },
  taskName: { fontSize: 14, marginTop: 2 },
  entryRight: { alignItems: 'flex-end' },
  hoursLabel: { fontWeight: '600', marginBottom: 4 },
  hoursValue: { fontSize: 16 },

  /* back button */
  backButton: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1F4A72',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
