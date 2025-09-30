import React, { useState, useMemo } from "react";
import { View, Text, SectionList, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useAuthenticatedUser,
  useTimeEntries,
  useMultiplePerformedTasks,
} from "@/hooks/useTimeEntry";
import { timeCardsStyles } from "@/styles/timeCardsStyles";
import { TimeEntry } from "@/models/TimeEntry";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import ManualEntryModal from "./ManualEntryModal";
import EditEntryModal from "./EditEntryModal";

interface TimeEntrySection {
  title: string;
  data: TimeEntryWithTasks[];
}

interface TimeEntryWithTasks extends TimeEntry {
  performedTasks?: Task[];
}

// Main entries screen displaying user's time entries in chronological sections
// Uses SectionList to group entries by date (Today, Yesterday, specific dates)
// Supports infinite scrolling to load older entries in 2-week periods
// Displays performed tasks for each time entry with floating action button for manual entry
// Only shows edit button for pending entries (approved entries cannot be edited)
const EntriesScreen = () => {
  // Get authenticated user from AsyncStorage
  const {
    data: authenticatedUser,
    isLoading: authLoading,
    error: authError,
  } = useAuthenticatedUser();
  const userId = (authenticatedUser as User | null)?.id || null;

  // Fetch all time entries for the user
  const { data: timeEntries = [], isLoading: entriesLoading } =
    useTimeEntries(userId);

  // State for controlling how many weeks to display (starts with 2 weeks)
  const [weeksToShow, setWeeksToShow] = useState(2);

  // Manual entry modal state
  const [isManualEntryVisible, setIsManualEntryVisible] = useState(false);
  const [manualEntryDescription, setManualEntryDescription] = useState("");

  // Edit entry modal state
  const [isEditEntryVisible, setIsEditEntryVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimeEntryWithTasks | null>(
    null
  );
  const [editEntryDescription, setEditEntryDescription] = useState("");

  // Filter and organize time entries into sections
  const { sections, hasMoreEntries, entryIds } = useMemo(() => {
    // Filter out rejected entries and only show completed entries
    const validEntries = timeEntries.filter(
      (entry: TimeEntry) =>
        entry.approvalStatus !== "rejected" && entry.clockOut !== null
    );

    // Calculate date range to show based on weeksToShow
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - weeksToShow * 7);
    startDate.setHours(0, 0, 0, 0);

    // Filter entries within the date range
    const entriesInRange = validEntries.filter((entry: TimeEntry) => {
      const entryDate = new Date(entry.clockOut);
      return entryDate >= startDate;
    });

    // Check if there are more entries beyond the current range
    const olderEntries = validEntries.filter((entry: TimeEntry) => {
      const entryDate = new Date(entry.clockOut);
      return entryDate < startDate;
    });

    // Group entries by date sections
    const sections: TimeEntrySection[] = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    yesterday.setHours(23, 59, 59, 999);

    // Group entries by date
    const entriesByDate = new Map<string, TimeEntry[]>();

    entriesInRange.forEach((entry: TimeEntry) => {
      const entryDate = new Date(entry.clockOut);
      const dateKey = entryDate.toDateString();

      if (!entriesByDate.has(dateKey)) {
        entriesByDate.set(dateKey, []);
      }
      entriesByDate.get(dateKey)!.push(entry);
    });

    // Sort entries within each date (newest first)
    entriesByDate.forEach((entries) => {
      entries.sort(
        (a, b) =>
          new Date(b.clockOut).getTime() - new Date(a.clockOut).getTime()
      );
    });

    // Create sections based on date
    const sortedDates = Array.from(entriesByDate.keys()).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    sortedDates.forEach((dateKey) => {
      const entries = entriesByDate.get(dateKey)!;
      const entryDate = new Date(dateKey);

      // Determine section title
      let sectionTitle = "";

      if (entryDate.toDateString() === today.toDateString()) {
        sectionTitle = "Today";
      } else if (entryDate.toDateString() === yesterday.toDateString()) {
        sectionTitle = "Yesterday";
      } else {
        // Format as "SUN, JUL 20"
        const dayName = entryDate
          .toLocaleDateString("en-US", { weekday: "short" })
          .toUpperCase();
        const monthName = entryDate
          .toLocaleDateString("en-US", { month: "short" })
          .toUpperCase();
        const dayNumber = entryDate.getDate();
        sectionTitle = `${dayName}, ${monthName} ${dayNumber}`;
      }

      sections.push({
        title: sectionTitle,
        data: entries,
      });
    });

    // Extract all entry IDs for bulk task fetching
    const entryIds = entriesInRange.map((entry) => entry.entryId);

    return {
      sections,
      hasMoreEntries: olderEntries.length > 0,
      entryIds,
    };
  }, [timeEntries, weeksToShow]);

  // Fetch performed tasks for all visible entries
  const { data: entryTasks = {}, isLoading: tasksLoading } =
    useMultiplePerformedTasks(entryIds);

  // Combine entries with their performed tasks
  const sectionsWithTasks = useMemo(() => {
    return sections.map((section) => ({
      ...section,
      data: section.data.map((entry) => ({
        ...entry,
        performedTasks: entryTasks[entry.entryId] || [],
      })),
    }));
  }, [sections, entryTasks]);

  // Handle loading more entries (extend date range by 2 weeks)
  const handleLoadMore = () => {
    setWeeksToShow((prev) => prev + 2);
  };

  // Handle manual entry modal success
  const handleManualEntrySuccess = () => {
    console.log("[EntriesScreen] Manual entry created successfully");
    setIsManualEntryVisible(false);
    setManualEntryDescription("");
  };

  // Handle edit entry modal success
  const handleEditEntrySuccess = () => {
    console.log("[EntriesScreen] Entry edited successfully");
    setIsEditEntryVisible(false);
    setEditingEntry(null);
    setEditEntryDescription("");
  };

  // Convert duration seconds to hours and minutes display
  const formatDuration = (duration: number): string => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);

    if (hours === 0) {
      return `${minutes}m`;
    } else if (minutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${minutes}m`;
    }
  };

  // Format time display for card header (e.g., "3:15PM - 6:45PM")
  const formatTimeRange = (clockIn: string, clockOut: string): string => {
    const startTime = new Date(clockIn).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const endTime = new Date(clockOut).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return `${startTime} - ${endTime}`;
  };

  // Format performed tasks for display
  const formatPerformedTasks = (tasks: Task[]): string => {
    if (!tasks || tasks.length === 0) {
      return "(No tasks recorded)";
    }
    return `(${tasks.map((task) => task.name).join(", ")})`;
  };

  // Handle edit button press - open edit modal with pre-populated data
  const handleEditPress = (entry: TimeEntryWithTasks) => {
    console.log(
      `[EntriesScreen] Opening edit modal for entry: ${entry.entryId}`
    );
    setEditingEntry(entry);
    setEditEntryDescription(entry.description || "");
    setIsEditEntryVisible(true);
  };

  // Render individual time entry card
  const renderTimeEntryCard = ({ item }: { item: TimeEntryWithTasks }) => {
    const isApproved = item.approvalStatus === "approved";
    const isPending = item.approvalStatus === "pending";
    const statusColor = isApproved ? "#16a34a" : "#6b7280";

    return (
      <View
        style={[timeCardsStyles.entryCard, { borderLeftColor: statusColor }]}
      >
        {/* Card Header */}
        <View style={timeCardsStyles.cardHeader}>
          <Text style={timeCardsStyles.timeRange}>
            {formatTimeRange(item.clockIn, item.clockOut)}
          </Text>
          <Text style={timeCardsStyles.duration}>
            {formatDuration(item.duration)}
          </Text>
        </View>

        {/* Card Content */}
        <View style={timeCardsStyles.cardContent}>
          <Text style={timeCardsStyles.approvalStatus}>
            Approval Status:{" "}
            {item.approvalStatus.charAt(0).toUpperCase() +
              item.approvalStatus.slice(1)}
          </Text>

          <Text style={timeCardsStyles.performedTasks}>
            Performed Tasks: {formatPerformedTasks(item.performedTasks || [])}
          </Text>

          {item.description && (
            <Text style={timeCardsStyles.description}>
              Description: {item.description}
            </Text>
          )}
        </View>

        {/* Separator Line */}
        <View style={timeCardsStyles.separator} />

        {/* Bottom Section with Edit Button - Only show for pending entries */}
        <View style={timeCardsStyles.cardFooter}>
          <View style={timeCardsStyles.editButtonContainer}>
            {isPending && (
              <Pressable
                style={timeCardsStyles.editButton}
                onPress={() => handleEditPress(item)}
              >
                <Ionicons name="pencil" size={16} color="#6b7280" />
                <Text style={timeCardsStyles.editButtonText}>Edit</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  };

  // Render section header
  const renderSectionHeader = ({ section }: { section: TimeEntrySection }) => (
    <View style={timeCardsStyles.sectionHeader}>
      <Text style={timeCardsStyles.sectionTitle}>{section.title}</Text>
    </View>
  );

  // Render load more footer
  const renderFooter = () => {
    if (!hasMoreEntries) return null;

    return (
      <View style={timeCardsStyles.loadMoreContainer}>
        <Pressable
          style={timeCardsStyles.loadMoreButton}
          onPress={handleLoadMore}
        >
          <Text style={timeCardsStyles.loadMoreText}>Load More</Text>
        </Pressable>
      </View>
    );
  };

  const loading = authLoading || entriesLoading || tasksLoading;

  // Show loading state while data is being fetched
  if (loading) {
    return (
      <View style={timeCardsStyles.centerContainer}>
        <Text style={timeCardsStyles.loadingText}>Loading entries...</Text>
      </View>
    );
  }

  // Show error state if authentication fails
  if (authError) {
    return (
      <View style={timeCardsStyles.centerContainer}>
        <Text style={timeCardsStyles.errorText}>
          Authentication Error: Please log in again
        </Text>
      </View>
    );
  }

  // Show error if no user is found
  if (!userId) {
    return (
      <View style={timeCardsStyles.centerContainer}>
        <Text style={timeCardsStyles.errorText}>
          No user found. Please log in.
        </Text>
      </View>
    );
  }

  // Show empty state if no entries exist
  if (sectionsWithTasks.length === 0) {
    return (
      <View style={timeCardsStyles.container}>
        <View style={timeCardsStyles.centerContainer}>
          <Text style={timeCardsStyles.emptyText}>No time entries found</Text>
        </View>

        {/* Floating Action Button */}
        <Pressable
          style={timeCardsStyles.floatingButton}
          onPress={() => setIsManualEntryVisible(true)}
        >
          <Ionicons name="add" size={24} color="#ffffff" />
        </Pressable>

        {/* Manual Entry Modal */}
        <ManualEntryModal
          visible={isManualEntryVisible}
          onClose={() => {
            setIsManualEntryVisible(false);
            setManualEntryDescription("");
          }}
          onSave={handleManualEntrySuccess}
          userId={userId}
          description={manualEntryDescription}
          setDescription={setManualEntryDescription}
        />
      </View>
    );
  }

  return (
    <View style={timeCardsStyles.container}>
      <SectionList
        sections={sectionsWithTasks}
        keyExtractor={(item) => item.entryId}
        renderItem={renderTimeEntryCard}
        renderSectionHeader={renderSectionHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={timeCardsStyles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <Pressable
        style={timeCardsStyles.floatingButton}
        onPress={() => setIsManualEntryVisible(true)}
      >
        <Ionicons name="add" size={24} color="#ffffff" />
      </Pressable>

      {/* Manual Entry Modal */}
      <ManualEntryModal
        visible={isManualEntryVisible}
        onClose={() => {
          setIsManualEntryVisible(false);
          setManualEntryDescription("");
        }}
        onSave={handleManualEntrySuccess}
        userId={userId}
        description={manualEntryDescription}
        setDescription={setManualEntryDescription}
      />

      {/* Edit Entry Modal */}
      {editingEntry && (
        <EditEntryModal
          visible={isEditEntryVisible}
          onClose={() => {
            setIsEditEntryVisible(false);
            setEditingEntry(null);
            setEditEntryDescription("");
          }}
          onSave={handleEditEntrySuccess}
          entry={editingEntry}
          description={editEntryDescription}
          setDescription={setEditEntryDescription}
        />
      )}
    </View>
  );
};

export default EntriesScreen;
