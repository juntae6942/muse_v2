import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { postShareApi, type TicketBook } from '@/api/ticketBookApi';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { CreateTicketIcon } from '@/components/icons/CreateTicketIcon';
import { ShareIcon } from '@/components/icons/ShareIcon';
import { PhotoCalendar } from '@/components/ticketBook/PhotoCalendar';
import { TicketBookList } from '@/components/ticketBook/TicketBookList';
import { GRAY1, GRAY4, NAVY, WHITE } from '@/constants/colors';
import { sortByViewDate, useTicketBooks } from '@/hooks/useTicketBooks';

const TABS = ['티켓북', '포토캘린더'] as const;

const goDetail = (id: number) =>
  router.push({ pathname: '/ticket-book/[ticketBookId]', params: { ticketBookId: id } });

const share = async (ticketBooks: TicketBook[]) => {
  if (!ticketBooks.some(({ reviewResponse }) => reviewResponse.visible)) {
    Alert.alert('공유할 티켓북이 없어요', "'나만 보기'로 작성한 티켓북은 공유되지 않아요.");
    return;
  }
  try {
    const { data: url } = await postShareApi();
    await Share.share({ url });
  } catch {
    Alert.alert('공유 링크를 만들지 못했어요', '잠시 후 다시 시도해 주세요.');
  }
};

// 웹 pages/TicketBook.jsx
export default function TicketBookScreen() {
  const { data, failed, retry } = useTicketBooks();
  const [tab, setTab] = useState<(typeof TABS)[number]>('티켓북');

  if (!data) {
    return (
      <LoadState error={failed ? '티켓북을 불러오지 못했어요' : undefined} onRetry={retry} />
    );
  }

  const ticketBooks = sortByViewDate(data);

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
        {ticketBooks.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="티켓북 공유하기"
            hitSlop={8}
            onPress={() => share(ticketBooks)}>
            <ShareIcon />
          </Pressable>
        )}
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
