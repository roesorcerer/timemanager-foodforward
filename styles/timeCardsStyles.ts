import { StyleSheet, Dimensions } from 'react-native';


export const timeCardsStyles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },

  // Section styles
  sectionHeader: {
    backgroundColor: '#f9fafb',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },

  // Entry card styles
  entryCard: {
    backgroundColor: '#f5f5dc', 
    borderRadius: 8,
    marginVertical: 6,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  // Card header styles
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeRange: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  duration: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },

  // Card content styles
  cardContent: {
    marginBottom: 12,
  },
  approvalStatus: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  performedTasks: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },

  // Separator and footer styles
  separator: {
    height: 1,
    backgroundColor: '#d1d5db',
    marginVertical: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButtonContainer: {
    alignItems: 'flex-end',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  editButtonText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 4,
  },

  // Load more styles
  loadMoreContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadMoreButton: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  loadMoreText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Floating Action Button styles
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  // State text styles
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
  },
  placeholderText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
  },
});
