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
import { startOfWeek, endOfWeek } from 'date-fns';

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
  const [tasks, setTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);

  // which day is "selected" (for highlight)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(getStartOfThisWeek());
  const [selectedWeekEnd, setSelectedWeekEnd] = useState<Date>(getEndOfThisWeek());

  // colors for piechart
  const TASK_COLORS: string[] = [
    '#f97316', '#dc2626', '#6b7280', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ef4444'
  ];
  // load entries whenever window changes
  useEffect(() => {
    if (!userId) return;
    (async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/time/entries/user/${userId}`
        );
        if (!res.ok) throw new Error('Fetch failed');
        const json = await res.json();
        setEntries(json.entries || []);
      } catch (e) {
        console.error('Error loading user reports', e);
      }
    })();
  }, [userId]);

  // Fetch tasks when component mounts
  useEffect(() => {
    (async () => {
      setTasksLoading(true);
      setTasksError(null);
      try {
        const res = await fetch(`${API_URL}/api/tasks`);
        if (!res.ok) throw new Error('Failed to fetch tasks');
        const json = await res.json();
        setTasks(json.tasks || []);
      } catch (e) {
        console.error('Error loading tasks', e);
        setTasksError(e instanceof Error ? e.message : 'Failed to load tasks');
      } finally {
        setTasksLoading(false);
      }
    })();
  }, []);

  // Filter entries for the selected week
  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const entryDate = new Date(entry.clockIn);
      return entryDate >= selectedWeekStart && entryDate <= selectedWeekEnd;
    });
  }, [entries, selectedWeekStart, selectedWeekEnd]);

  // Calculate total hours for the selected week
  const totalHours = useMemo(() => {
    return filteredEntries.reduce((sum, e) => sum + (e.duration || 0) / 3600, 0);
  }, [filteredEntries]);

  // Group entries by date for the selected week
  const grouped = useMemo(() => {
    const byDate: Record<string, any[]> = {};
    filteredEntries.forEach((e) => {
      if (!e.clockOut) return; // skip open‑ended
      const dayKey = format(new Date(e.clockIn), 'yyyy-MM-dd');
      if (!byDate[dayKey]) byDate[dayKey] = [];
      byDate[dayKey].push(e);
    });
    return byDate;
  }, [filteredEntries]);

  // Calculate task breakdown for pie chart with task names
  const taskBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
  
    filteredEntries.forEach(entry => {
      if (!entry.taskId || !entry.duration) return;
  
      const task = tasks.find(t => t.id === entry.taskId);
      if (!task) return;
      
      const taskName = task.name;
      if (!counts[taskName]) counts[taskName] = 0;
      counts[taskName] += entry.duration / 3600;
    });
  
    // Convert to PieChart format
    const taskNames = Object.keys(counts);
    return taskNames.map((taskName, idx) => ({
      key: taskName,
      count: counts[taskName],
      color: TASK_COLORS[idx % TASK_COLORS.length],
    }));
  }, [filteredEntries, tasks]);

  // Update week start/end when selected date changes
  useEffect(() => {
    setSelectedWeekStart(getStartOfThisWeek(selectedDate));
    setSelectedWeekEnd(getEndOfThisWeek(selectedDate));
  }, [selectedDate]);

  // WEEK HEADER text
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 }); // Sunday
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 });
  
  const weekHeader = `Week of: ${format(weekStart, 'MMMM do')} to ${format(weekEnd, 'MMMM do')}`;
  

  function getStartOfThisWeek(date = new Date()) {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay() + 1);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  
  function getEndOfThisWeek(date = new Date()) {
    const end = new Date(date);
    end.setDate(end.getDate() - end.getDay() + 7);
    end.setHours(23, 59, 59, 999);
    return end;
  }
  // build array of all days in window
  const dayList = useMemo(() => {
    const days = [];
    const total = differenceInCalendarDays(endDate, startDate) + 1;
    for (let i = 0; i < total; i++) {
      days.push(addDays(startDate, i));
    }
    return days;
  }, [startDate, endDate]);

  if (userLoading) {
    return (
      <View style={styles.loader}>
        <Text>Loading…</Text>
      </View>
    );
  }

  if (tasksLoading) {
    return (
      <View style={styles.loader}>
        <Text>Loading tasks...</Text>
      </View>
    );
  }

  if (tasksError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading tasks: {tasksError}</Text>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>FoodForward</Text>
        </View>

        {/* Week range */}
        <Text style={styles.weekRange}>{weekHeader}</Text>

        {/* DATE SCROLLER */}
        <View style={styles.dateScrollerContainer}>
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
        </View>

        {/* Top card for report */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Time Summary</Text>
          <View style={styles.summaryContentRow}>
            {/* LEFT COLUMN: Hours + Button */}
            <View style={styles.summaryLeft}>
              <Text>Total Hours</Text>
              <Text style={styles.totalHours}>
                {totalHours.toFixed(0)}/{userInfo?.weeklyLimit ?? 0} Hours
              </Text>
            </View>

            {/* RIGHT COLUMN: Pie Chart + Legend */}
            <View style={styles.summaryRight}>
              {taskBreakdown.length === 0 ? (
                <Text style={styles.noData}>No Task Data</Text>
              ) : (
                <>
                  <PieChart
                    data={taskBreakdown}
                    length={100}
                    rotation={-90}
                    zeroTotalCircleColor="#F1F6F9"
                    containerProps={{ style: styles.pieChart }}
                    svgProps={{}}
                    gProps={{}}
                    circleProps={{}}
                  />
                  <View style={styles.legendContainer}>
                    {taskBreakdown.map((item) => (
                      <View key={item.key} style={styles.legendItem}>
                        <View
                          style={[styles.legendDot, { backgroundColor: item.color }]}
                        />
                        <Text style={styles.legendLabel}>{item.key}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </View>
          </View>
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
                {dayEntries.map((e) => {
                  const task = tasks.find(t => t.id === e.taskId);
                  const taskName = task ? task.name : 'Unknown Task';
                  return (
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
                          {taskName}
                        </Text>
                      </View>
                      <View style={styles.entryRight}>
                        <Text style={styles.hoursLabel}>Hours</Text>
                        <Text style={styles.hoursValue}>
                          {(e.duration / 3600).toFixed(0)}
                        </Text>
                      </View>
                    </View>
                  );
                })}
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
  container: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#eef3f9',
    paddingTop: 60, // Add padding to account for header
  },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    position: 'absolute', // Make header fixed at top
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#eef3f9',
    zIndex: 1, // Ensure header stays above other content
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

  dateScrollerContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dateScrollerCenter: {
    flexGrow: 1,
    flexDirection: "row",
    justifyContent: "center",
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
    maxWidth: 400,
    width: '90%',
    height: 200,
    backgroundColor: '#fff7df',
    borderRadius: 20,
    padding: 16,
    alignSelf: 'center',
    elevation: 4,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F4A72',
    marginBottom: 8,
    alignSelf: 'center',
  },
  summaryLeft: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  
  summaryRight: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  summaryContentRow: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    height: '100%',
  },
  summaryTop: {
    alignItems: 'center',
    marginBottom: 16,
  },
  
  generateButtonLarge: {
    backgroundColor: '#cde4b3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginBottom: 20,
  },

  generateButtonText: {
    fontSize: 14,
    color: '#1f2937',
  },
  pieWrapper: {
    alignItems: 'center',
  },
  
  pieChart: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },

  noData: {
    fontSize: 14,
    color: '#888',
  },
  
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 4,
  },
  
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  
  legendLabel: {
    fontSize: 12,
    color: '#374151',
  },
  
  chartContainer: {
    alignItems: 'center',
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

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
});

