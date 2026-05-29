import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { Colors } from '../constants/Colors';

interface CalendarModalProps {
  visible: boolean;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
}

export function CalendarModal({ visible, selectedDate, onSelectDate, onClose }: CalendarModalProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));

  // Update currentMonth when modal becomes visible or selectedDate changes
  useEffect(() => {
    if (visible) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [visible, selectedDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // Calculate calendar days
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday, etc.
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const days: (Date | null)[] = [];
  
  // Fill in blanks for days of the week before the 1st of the month
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }

  // Fill in actual days of the month
  for (let d = 1; d <= totalDaysInMonth; d++) {
    days.push(new Date(year, month, d));
  }

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  };

  const handleSelectDay = (date: Date) => {
    onSelectDate(date);
    onClose();
  };

  const handleJumpToToday = () => {
    const today = new Date();
    onSelectDate(today);
    onClose();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <TouchableOpacity 
          style={styles.modalContainer} 
          activeOpacity={1} // Prevents click propagation to overlay
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.monthTitle}>
              {monthNames[month]} {year}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color={Colors.textDim} size={20} />
            </TouchableOpacity>
          </View>

          {/* Month Navigation */}
          <View style={styles.navigation}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
              <ChevronLeft color={Colors.text} size={24} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleJumpToToday} style={styles.todayTextButton}>
              <Text style={styles.todayTextButtonLabel}>Jump to Today</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
              <ChevronRight color={Colors.text} size={24} />
            </TouchableOpacity>
          </View>

          {/* Day of Week Labels */}
          <View style={styles.weekLabels}>
            {dayNames.map((name, index) => (
              <Text key={index} style={styles.weekLabelText}>
                {name}
              </Text>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.grid}>
            {days.map((date, index) => {
              if (!date) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }

              const isSelected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, new Date());

              return (
                <TouchableOpacity
                  key={`day-${date.getDate()}`}
                  style={[
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                  ]}
                  onPress={() => handleSelectDay(date)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.dayTextSelected,
                      isToday && !isSelected && styles.dayTextToday,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const { width } = Dimensions.get('window');
const cellWidth = Math.floor((width - 48 - 32) / 7); // Width minus padding/margin

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#353535',
  },
  todayTextButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#353535',
  },
  todayTextButtonLabel: {
    color: Colors.accent,
    fontWeight: 'bold',
    fontSize: 14,
  },
  weekLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 8,
  },
  weekLabelText: {
    width: cellWidth,
    textAlign: 'center',
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: 'bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayCell: {
    width: cellWidth,
    height: cellWidth,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
    borderRadius: cellWidth / 2,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.accent,
  },
  dayText: {
    color: Colors.text,
    fontSize: 16,
  },
  dayTextSelected: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  dayTextToday: {
    color: Colors.accent,
    fontWeight: 'bold',
  },
});
