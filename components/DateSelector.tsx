import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { ChevronLeft, ChevronRight, Calendar, RotateCcw } from 'lucide-react-native';
import { Colors } from '../constants/Colors';
import { CalendarModal } from './CalendarModal';

interface DateSelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export function DateSelector({ selectedDate, onSelectDate }: DateSelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(selectedDate.getDate() - 1);
    onSelectDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(selectedDate.getDate() + 1);
    onSelectDate(next);
  };

  const handleJumpToToday = () => {
    onSelectDate(new Date());
  };

  const formatDateLabel = (date: Date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const isSameDay = (d1: Date, d2: Date) => 
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear();

    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const dayNum = date.getDate();
    const year = date.getFullYear();

    if (isSameDay(date, today)) {
      return `Today (${dayName})`;
    } else if (isSameDay(date, yesterday)) {
      return `Yesterday (${dayName})`;
    } else if (isSameDay(date, tomorrow)) {
      return `Tomorrow (${dayName})`;
    } else {
      return `${dayName}, ${monthName} ${dayNum}, ${year}`;
    }
  };

  const notToday = !isToday(selectedDate);

  return (
    <View style={styles.container}>
      {/* Date Header Title and Reset Shortcut */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaction Date</Text>
        {notToday && (
          <TouchableOpacity onPress={handleJumpToToday} style={styles.todayPill}>
            <RotateCcw color={Colors.accent} size={12} style={styles.todayPillIcon} />
            <Text style={styles.todayPillText}>Back to Today</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Date Stepper Card */}
      <View style={styles.selectorCard}>
        <TouchableOpacity onPress={handlePrevDay} style={styles.arrowButton}>
          <ChevronLeft color={Colors.text} size={22} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.dateDisplay}>
          <Calendar color={notToday ? Colors.accent : Colors.primary} size={18} style={styles.calendarIcon} />
          <Text style={[styles.dateText, notToday && styles.dateTextHistorical]}>
            {formatDateLabel(selectedDate)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleNextDay} style={styles.arrowButton}>
          <ChevronRight color={Colors.text} size={22} />
        </TouchableOpacity>
      </View>

      {/* Calendar Picker Modal */}
      <CalendarModal
        visible={modalVisible}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    color: Colors.textDim,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c3434', // Subtle teal background tint
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(3, 218, 198, 0.2)',
  },
  todayPillIcon: {
    marginRight: 4,
  },
  todayPillText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 56,
  },
  arrowButton: {
    width: 48,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDisplay: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 56,
  },
  calendarIcon: {
    marginRight: 8,
  },
  dateText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  dateTextHistorical: {
    color: Colors.accent,
  },
});
