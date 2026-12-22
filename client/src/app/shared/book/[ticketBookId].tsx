import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BackHeader } from '@/components/common/BackHeader';
import { LoadState } from '@/components/common/LoadState';
import { TicketBookCover, type TicketBookItem } from '@/components/ticketBook/TicketBookCover';
import { TicketBookViewer } from '@/components/ticketBook/TicketBookViewer';
import { GRAY1 } from '@/constants/colors';
import { useSharedTicketBooks } from '@/hooks/useTicketBooks';

// 웹 pages/SharedTicketBookDetail.jsx. 티켓북 상세 API 는 주인만 볼 수 있어서 공유 목록에서 찾는다
export default function SharedTicketBookDetailScreen() {
  const { ticketBookId, identifier } = useLocalSearchParams<{
    ticketBookId: string;
    identifier: string;
  }>();
  const { data, failed, retry } = useSharedTicketBooks(identifier);
  const [item, setItem] = useState<TicketBookItem | null>(null);
  const ticketBook = data?.ticketBooks.find(({ id }) => String(id) === ticketBookId);

  return (
    <View style={styles.screen}>
      <BackHeader title="티켓북" backgroundColor={GRAY1} />
      {ticketBook ? (
        <ScrollView contentContainerStyle={styles.content}>
          <TicketBookCover ticketBook={ticketBook} onOpen={setItem} />
          <TicketBookViewer ticketBook={ticketBook} item={item} onClose={() => setItem(null)} />
        </ScrollView>
      ) : (
        <LoadState
          error={failed || data ? '공유된 티켓북을 불러오지 못했어요' : undefined}
          onRetry={retry}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GRAY1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
});
