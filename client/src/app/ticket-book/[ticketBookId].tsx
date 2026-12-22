import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { deleteTicketBookApi } from '@/api/ticketBookApi';
import { BackHeader } from '@/components/common/BackHeader';
import { LoadState } from '@/components/common/LoadState';
import { DeleteIcon } from '@/components/icons/DeleteIcon';
import { EditIcon } from '@/components/icons/EditIcon';
import { TicketBookCover, type TicketBookItem } from '@/components/ticketBook/TicketBookCover';
import { TicketBookViewer } from '@/components/ticketBook/TicketBookViewer';
import { GRAY1 } from '@/constants/colors';
import { useTicketBook } from '@/hooks/useTicketBooks';

// 웹 pages/TicketBookDetail.jsx
export default function TicketBookDetailScreen() {
  const { ticketBookId } = useLocalSearchParams<{ ticketBookId: string }>();
  const { data: ticketBook, failed, retry } = useTicketBook(ticketBookId);
  const [item, setItem] = useState<TicketBookItem | null>(null);

  const remove = async () => {
    try {
      await deleteTicketBookApi(ticketBookId);
      router.dismissTo('/ticket');
    } catch {
      Alert.alert('티켓북을 삭제하지 못했어요', '잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <View style={styles.screen}>
      <BackHeader title="티켓북" backgroundColor={GRAY1}>
        {ticketBook && (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="수정"
              hitSlop={8}
              onPress={() =>
                router.push({
                  pathname: '/ticket-book/create/[performanceId]',
                  params: { performanceId: ticketBook.performanceId, ticketBookId },
                })
              }>
              <EditIcon />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="삭제"
              hitSlop={8}
              onPress={() =>
                Alert.alert('이 티켓북을 삭제하시겠어요?', '삭제하면 되돌릴 수 없어요.', [
                  { text: '취소', style: 'cancel' },
                  { text: '삭제', style: 'destructive', onPress: remove },
                ])
              }>
              <DeleteIcon />
            </Pressable>
          </>
        )}
      </BackHeader>
      {ticketBook ? (
        <ScrollView contentContainerStyle={styles.content}>
          <TicketBookCover ticketBook={ticketBook} onOpen={setItem} />
          <TicketBookViewer ticketBook={ticketBook} item={item} onClose={() => setItem(null)} />
        </ScrollView>
      ) : (
        <LoadState error={failed ? '티켓북을 불러오지 못했어요' : undefined} onRetry={retry} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GRAY1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
});
