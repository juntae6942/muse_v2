import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BackHeader } from '@/components/common/BackHeader';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { TicketBookList } from '@/components/ticketBook/TicketBookList';
import { GRAY5 } from '@/constants/colors';
import { sortByViewDate, useSharedTicketBooks } from '@/hooks/useTicketBooks';

// 웹 pages/SharedBook.jsx. 로그인하지 않아도 볼 수 있다
export default function SharedTicketBooksScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, failed, retry } = useSharedTicketBooks(id);

  return (
    <View style={styles.screen}>
      <BackHeader title={data ? `${data.username}님의 티켓북` : '티켓북'} />
      {data ? (
        <TicketBookList
          ticketBooks={sortByViewDate(data.ticketBooks)}
          onSelect={(ticketBookId) =>
            router.push({
              pathname: '/shared/book/[ticketBookId]',
              params: { ticketBookId, identifier: id },
            })
          }
          empty={
            <Text color={GRAY5} style={styles.empty}>
              공개된 티켓북이 없어요
            </Text>
          }
        />
      ) : (
        <LoadState
          error={failed ? '공유된 티켓북을 불러오지 못했어요' : undefined}
          onRetry={retry}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { marginTop: 100, textAlign: 'center' },
});
