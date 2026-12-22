import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { getPosterSource } from '@/api/performanceApi';
import type { TicketBook } from '@/api/ticketBookApi';
import { Text } from '@/components/common/Text';
import { GRAY1, GRAY4, NAVY, WHITE } from '@/constants/colors';
import { parseViewDate, toDateKey } from '@/utils/date';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

interface PhotoCalendarProps {
  ticketBooks: TicketBook[];
  onSelect: (id: number) => void;
}

// 웹 ticketBook/Calendar.jsx: 공연을 본 날짜 칸에 포스터를 보여준다
export function PhotoCalendar({ ticketBooks, onSelect }: PhotoCalendarProps) {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const byDate = new Map<string, TicketBook[]>();
  ticketBooks.forEach((ticketBook) => {
    const key = toDateKey(parseViewDate(ticketBook.viewDate));
    byDate.set(key, [...(byDate.get(key) ?? []), ticketBook]);
  });

  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: month.getDay() }, () => 0),
    ...Array.from({ length: lastDay }, (_, index) => index + 1),
  ];

  const move = (amount: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));

  const select = (books: TicketBook[]) => {
    if (books.length === 1) {
      onSelect(books[0].id);
      return;
    }
    Alert.alert('어떤 공연을 볼까요?', undefined, [
      ...books.map(({ id, performanceName }) => ({
        text: performanceName,
        onPress: () => onSelect(id),
      })),
      { text: '취소', style: 'cancel' as const },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="이전 달" hitSlop={12} onPress={() => move(-1)}>
          <Text size={24}>‹</Text>
        </Pressable>
        <Text size={16} weight="BOLD">
          {month.getFullYear()}년 {month.getMonth() + 1}월
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="다음 달" hitSlop={12} onPress={() => move(1)}>
          <Text size={24}>›</Text>
        </Pressable>
      </View>
      <View style={styles.grid}>
        {WEEKDAYS.map((weekday) => (
          <Text key={weekday} size={13} color={GRAY4} style={styles.weekday}>
            {weekday}
          </Text>
        ))}
        {cells.map((day, index) => {
          if (!day) return <View key={index} style={styles.cell} />;
          const books = byDate.get(
            toDateKey(new Date(month.getFullYear(), month.getMonth(), day)),
          );
          return (
            <View key={index} style={styles.cell}>
              <Text size={13} weight="SEMIBOLD">
                {day}
              </Text>
              {books && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${day}일, ${books.map((book) => book.performanceName).join(', ')}`}
                  style={styles.poster}
                  onPress={() => select(books)}>
                  <Image source={getPosterSource(books[0].performanceId)} style={styles.image} />
                  {books.length > 1 && (
                    <View style={styles.badge}>
                      <Text size={10} weight="BOLD" color={WHITE}>
                        {books.length}
                      </Text>
                    </View>
                  )}
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 18, paddingVertical: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', paddingBottom: 12 },
  cell: { width: `${100 / 7}%`, height: 92, alignItems: 'center', gap: 4, paddingHorizontal: 2 },
  poster: { width: '100%', height: 66 },
  image: { flex: 1, borderRadius: 5, backgroundColor: GRAY1 },
  badge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NAVY,
  },
});
