import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { CreateTicketIcon } from '@/components/icons/CreateTicketIcon';
import { PhotoCalendar } from '@/components/ticketBook/PhotoCalendar';
import { TicketBookList } from '@/components/ticketBook/TicketBookList';
import { GRAY1, GRAY4, NAVY, WHITE } from '@/constants/colors';
import { useTicketBooks } from '@/hooks/useTicketBooks';
import { parseViewDate } from '@/utils/date';

const TABS = ['티켓북', '포토캘린더'] as const;

const goDetail = (id: number) =>
  router.push({ pathname: '/ticket-book/[ticketBookId]', params: { ticketBookId: id } });

// 웹 pages/TicketBook.jsx
export default function TicketBookScreen() {
  const { data, failed, retry } = useTicketBooks();
  const [tab, setTab] = useState<(typeof TABS)[number]>('티켓북');

  if (!data) {
    return (
      <LoadState error={failed ? '티켓북을 불러오지 못했어요' : undefined} onRetry={retry} />
    );
  }

  // 최근에 본 공연부터
  const ticketBooks = [...data].sort(
    (a, b) => parseViewDate(b.viewDate).getTime() - parseViewDate(a.viewDate).getTime(),
  );

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.toggle}>
          {TABS.map((name) => (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === name }}
              style={[styles.toggleButton, tab === name && styles.selected]}
              onPress={() => setTab(name)}>
              <Text size={13} weight="MEDIUM" color={tab === name ? WHITE : GRAY4}>
                {name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="새 티켓북 만들기"
          hitSlop={12}
          onPress={() => router.navigate('/search')}>
          <CreateTicketIcon />
        </Pressable>
      </View>
      {tab === '티켓북' ? (
        <TicketBookList ticketBooks={ticketBooks} onSelect={goDetail} />
      ) : (
        <PhotoCalendar ticketBooks={ticketBooks} onSelect={goDetail} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  toggle: {
    flex: 1,
    flexDirection: 'row',
    height: 40,
    padding: 4,
    borderRadius: 20,
    backgroundColor: GRAY1,
  },
  toggleButton: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  selected: { backgroundColor: NAVY },
});
