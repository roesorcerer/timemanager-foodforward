import { StyleSheet } from 'react-native';

export const homeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    padding: 10,
    
  },
   clockCardContainer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  
  },
  loadingContainer: {
    flex: 1,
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
    color: 'red',
    marginBottom: 20,
  },
  progressCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    justifyContent: 'center',
    elevation: 2,
  },
  clockCard: {
    flex: 3,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 8,
  },
  cardSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 5,
    marginVertical: 12,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
  },
  exceededText: {
    color: '#dc2626',
    fontSize: 14,
    marginTop: 4,
    fontWeight: '500',
  },
  progressTimer: {
    fontSize: 50,
    fontWeight: '500',
    color: '#1f2937',
  },
  clockedInTime: {
    fontSize: 20,
    color: '#6b7280',
  },
  clockButton: {
    width: 300,
    height: 100,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  clockButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },

});
