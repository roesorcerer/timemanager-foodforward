import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import Button from "@/components/Button";
import { Calendar } from "react-native-calendars";
import MultiSelector from "@/components/MultiSelector";
import TimePicker from "@/components/TimePicker";
import { useTasks, useEditEntry } from "@/hooks/useTimeEntry";
import { Task } from "@/models/Task";
import { TimeEntry } from "@/models/TimeEntry";

interface EditEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  entry: TimeEntry & { performedTasks?: Task[] };
  description: string;
  setDescription: (desc: string) => void;
}

// Edit entry modal for modifying existing pending time entries
// Similar to ManualEntryModal but pre-populated with existing entry data
// Only allows editing of pending entries (approved entries cannot be modified)
// Updates both time entry data and associated performed tasks
// Used by: EntriesScreen edit button to modify pending time entries
const EditEntryModal: React.FC<EditEntryModalProps> = ({
  visible,
  onClose,
  onSave,
  entry,
  description,
  setDescription,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [clockInTime, setClockInTime] = useState(new Date());
  const [clockOutTime, setClockOutTime] = useState(new Date());
  const [error, setError] = useState<string>("");
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [activePicker, setActivePicker] = useState<"in" | "out" | null>(null);

  // Fetch available tasks using React Query
  const {
    data: tasks = [],
    isLoading: tasksLoading,
    error: tasksError,
  } = useTasks();

  // Edit entry mutation using React Query
  const editEntryMutation = useEditEntry();

  // Initialize form with entry data when modal becomes visible or entry changes
  useEffect(() => {
    if (visible && entry) {
      console.log(
        `[EditEntryModal] Initializing form with entry data: ${entry.entryId}`
      );
      initializeFormWithEntry();
    }
  }, [visible, entry]);

  // Initialize form fields with data from the existing entry
  const initializeFormWithEntry = () => {
    console.log("[EditEntryModal] Populating form with existing entry data");
    setActivePicker(null);

    // Set date from clockOut date
    const entryDate = new Date(entry.clockOut);
    setSelectedDate(entryDate);

    // Set times from existing entry
    const clockInDate = new Date(entry.clockIn);
    const clockOutDate = new Date(entry.clockOut);

    setClockInTime(clockInDate);
    setClockOutTime(clockOutDate);

    // Set tasks from performed tasks
    if (entry.performedTasks && entry.performedTasks.length > 0) {
      const taskIds = entry.performedTasks.map((task) => task.id);
      setSelectedTasks(taskIds);
      console.log(`[EditEntryModal] Pre-selected ${taskIds.length} tasks`);
    } else {
      setSelectedTasks([]);
    }

    // Description is already set via props
    setError("");
    setShowCalendar(false);
  };

  // Combine date and time into a single DateTime object
  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes());
    return combined;
  };

  // Format date for display in date picker button
  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });

  // Format time for display in time picker buttons
  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  // Calculate duration in seconds between clock in and clock out times
  const calculateDuration = (): number => {
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);
    return Math.max(0, Math.floor((outDT.getTime() - inDT.getTime()) / 1000));
  };

  // Remove leading/trailing whitespace from description
  const trimDescription = (description: string): string => {
    return description.trim();
  };

  // Convert calendar's UTC timestamp to local date without shifting the day
  const fixCalendarDate = (timestamp: number): Date => {
    const utcDate = new Date(timestamp);
    return new Date(
      utcDate.getUTCFullYear(),
      utcDate.getUTCMonth(),
      utcDate.getUTCDate()
    );
  };

  // Reset form to initial state (used when closing modal)
  const resetForm = () => {
    console.log("[EditEntryModal] Resetting form to initial state");
    setActivePicker(null);
    setError("");
    setShowCalendar(false);
  };

  // Validate form inputs and update the time entry
  const validateAndSave = async () => {
    console.log(
      `[EditEntryModal] Starting validation and save process for entry: ${entry.entryId}`
    );
    setError("");

    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);

    // Prevent selecting a date in the future
    const currentDate = new Date();
    if (inDT > currentDate) {
      console.error("[EditEntryModal] Validation failed: Future date selected");
      return setError("Future date selected.");
    }

    // Validate clock out is after clock in
    if (outDT <= inDT) {
      console.error(
        "[EditEntryModal] Validation failed: Clock-out must be after clock-in"
      );
      return setError("Clock-out must be after clock-in.");
    }

    // Validate at least one task is selected
    if (selectedTasks.length === 0) {
      console.error("[EditEntryModal] Validation failed: No tasks selected");
      return setError("Please select at least one task.");
    }

    try {
      const trimmedDesc = trimDescription(description);

      console.log(
        `[EditEntryModal] Editing entry: ${inDT.toISOString()} to ${outDT.toISOString()}`
      );

      // Update the time entry using ReactQuery mutation
      await editEntryMutation.mutateAsync({
        entryId: entry.entryId,
        data: {
          clockIn: inDT.toISOString(),
          clockOut: outDT.toISOString(),
          selectedTasks,
          description: trimmedDesc,
        },
      });

      console.log("[EditEntryModal] Entry edited successfully");

      // Reset form and close modal on success
      resetForm();
      onSave();
    } catch (e: any) {
      console.error("[EditEntryModal] Error editing entry:", e);
      setError(e.message || "Failed to update time entry");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modal}>
          {/* Modal Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Edit Time Entry</Text>
            <TouchableOpacity
              onPress={() => {
                console.log("[EditEntryModal] Edit cancelled by user");
                resetForm();
                onClose();
              }}
            >
              <FontAwesome5 name="times" size={20} />
            </TouchableOpacity>
          </View>

          {/* Modal Body */}
          <ScrollView style={styles.body}>
            {/* Entry Info Display */}
            <View style={styles.entryInfo}>
              <Text style={styles.entryInfoText}>
                Editing entry from{" "}
                {new Date(entry.clockIn).toLocaleDateString()}
              </Text>
              <Text style={styles.entryInfoSubtext}>
                Status:{" "}
                {entry.approvalStatus.charAt(0).toUpperCase() +
                  entry.approvalStatus.slice(1)}
              </Text>
            </View>

            {/* Date Selection */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowCalendar(!showCalendar)}
            >
              <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
              <FontAwesome5 name="calendar-alt" />
            </TouchableOpacity>

            {/* Calendar Display */}
            {showCalendar && (
              <Calendar
                onDayPress={(d: { timestamp: number }) => {
                  setSelectedDate(fixCalendarDate(d.timestamp));
                  setShowCalendar(false);
                }}
                markedDates={{
                  [selectedDate.toISOString().split("T")[0]]: {
                    selected: true,
                  },
                }}
              />
            )}

            {/* Clock In Time Selection */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setActivePicker("in")}
            >
              <Text style={styles.inputText}>
                In: {formatTime(clockInTime)}
              </Text>
              <FontAwesome5 name="clock" />
            </TouchableOpacity>

            {/* Clock Out Time Selection */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setActivePicker("out")}
            >
              <Text style={styles.inputText}>
                Out: {formatTime(clockOutTime)}
              </Text>
              <FontAwesome5 name="clock" />
            </TouchableOpacity>

            {/* Task Multi Selection */}
            <View style={styles.input}>
              <Text style={styles.label}>Task(s):</Text>

              {/* Loading state for tasks */}
              {tasksLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#3b82f6" />
                  <Text style={styles.loadingText}>Loading tasks...</Text>
                </View>
              ) : tasksError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>Failed to load tasks</Text>
                </View>
              ) : (tasks as Task[]).length === 0 ? (
                <Text style={styles.noTasksText}>No tasks available</Text>
              ) : (
                <MultiSelector<Task>
                  items={tasks}
                  selectedIds={selectedTasks}
                  setSelectedIds={setSelectedTasks}
                  getId={(task: Task) => task.id}
                  getLabel={(task: Task) => task.name}
                />
              )}
            </View>

            {/* Description Input */}
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Shift Comments..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />

            {/* Error Display */}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>

          {/* Modal Footer */}
          <View style={styles.footer}>
            <Button
              title="Cancel"
              onPress={() => {
                console.log("[EditEntryModal] Edit cancelled by user");
                resetForm();
                onClose();
              }}
              color="#6b7280"
              width="45%"
            />
            <Button
              title={
                editEntryMutation.isPending ? "Updating..." : "Save Changes"
              }
              onPress={validateAndSave}
              color="#f59e0b"
              width="45%"
              disabled={editEntryMutation.isPending}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Time Picker Modal */}
      {activePicker !== null && (
        <TimePicker
          visible={activePicker !== null}
          value={activePicker === "in" ? clockInTime : clockOutTime}
          onChange={(date) => {
            if (activePicker === "in") setClockInTime(date);
            else setClockOutTime(date);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modal: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fef3c7",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#92400e",
  },
  body: {
    padding: 16,
  },
  entryInfo: {
    backgroundColor: "#fef3c7",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  entryInfoText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#92400e",
    marginBottom: 4,
  },
  entryInfoSubtext: {
    fontSize: 12,
    color: "#a16207",
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    backgroundColor: "#f9fafb",
  },
  inputText: {
    fontSize: 14,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fef3c7",
  },
  error: {
    color: "#ef4444",
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  loadingText: {
    marginLeft: 8,
    color: "#6b7280",
  },
  errorContainer: {
    padding: 8,
  },
  errorText: {
    color: "#ef4444",
    marginBottom: 8,
  },
  noTasksText: {
    color: "#6b7280",
    padding: 8,
  },
});

export default EditEntryModal;
