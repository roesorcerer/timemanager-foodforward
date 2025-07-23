import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';

interface MultiSelectorProps<T> {
  items: T[];
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  getId: (item: T) => string;
  getLabel: (item: T) => string;
  label?: string;
}

function MultiSelector<T>({
  items,
  selectedIds,
  setSelectedIds,
  getId,
  getLabel,
  label,
}: MultiSelectorProps<T>) {
  const [isModalVisible, setModalVisible] = useState(false);
  const [tempSelectedIds, setTempSelectedIds] = useState<string[]>(selectedIds);

  const toggleSelection = (id: string) => {
    setTempSelectedIds(prev =>
      prev.includes(id)
        ? prev.filter(existing => existing !== id)
        : [...prev, id]
    );
  };

  const confirmSelection = () => {
    setSelectedIds(tempSelectedIds);
    setModalVisible(false);
  };

  const cancelSelection = () => {
    setTempSelectedIds(selectedIds);
    setModalVisible(false);
  };

  const removeFromFinalSelection = (id: string) => {
    const newIds = selectedIds.filter(existing => existing !== id);
    setSelectedIds(newIds);
  };

  const renderItem = ({ item }: { item: T }) => {
    const id = getId(item);
    const isSelected = tempSelectedIds.includes(id);
    return (
      <TouchableOpacity
        onPress={() => toggleSelection(id)}
        style={[styles.item, isSelected && styles.itemSelected]}
      >
        <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
          {isSelected ? '✓ ' : ''}{getLabel(item)}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSelectionPreview = () => {
    if (selectedIds.length === 0) return 'Select...';
    return `${selectedIds.length} item(s) selected`;
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      {/* Tappable preview */}
      <TouchableOpacity
        onPress={() => {
          setTempSelectedIds(selectedIds);
          setModalVisible(true);
        }}
        style={styles.selectorPreview}
      >
        <Text style={styles.selectorPreviewText}>{renderSelectionPreview()}</Text>
      </TouchableOpacity>

      {/* Chips showing selected items */}
      {selectedIds.length > 0 && (
        <View style={styles.selectedChipsContainer}>
          {selectedIds.map(id => {
            const item = items.find(i => getId(i) === id);
            if (!item) return null;
            return (
              <View key={id} style={styles.chip}>
                <Text style={styles.chipText}>{getLabel(item)}</Text>
                <TouchableOpacity onPress={() => removeFromFinalSelection(id)}>
                  <Text style={styles.chipRemove}>×</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal-based picker */}
      <Modal
        visible={isModalVisible}
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Tasks</Text>
            <FlatList
              data={items}
              renderItem={renderItem}
              keyExtractor={(item) => getId(item)}
              style={styles.list}
            />
            <View style={styles.buttonRow}>
              <Pressable onPress={cancelSelection} style={styles.cancelButton}>
                <Text style={styles.buttonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={confirmSelection} style={styles.confirmButton}>
                <Text style={styles.buttonText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  label: {
    fontWeight: '600',
    marginBottom: 5,
    fontSize: 16,
    color: '#374151',
  },
  selectorPreview: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#f9fafb',
  },
  selectorPreviewText: {
    color: '#6b7280',
    fontSize: 14,
  },
  selectedChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  chip: {
    backgroundColor: '#e0f2fe',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  chipText: {
    color: '#0369a1',
    marginRight: 4,
  },
  chipRemove: {
    fontWeight: 'bold',
    color: '#0369a1',
  },
  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemSelected: {
    backgroundColor: '#dbeafe',
  },
  itemText: {
    fontSize: 14,
    color: '#111827',
  },
  itemTextSelected: {
    fontWeight: '600',
    color: '#1d4ed8',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  list: {
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    padding: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
  },
  confirmButton: {
    padding: 10,
    backgroundColor: '#2563eb',
    borderRadius: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default MultiSelector;
