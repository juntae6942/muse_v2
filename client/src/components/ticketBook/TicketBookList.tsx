import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { getPosterSource } from '@/api/performanceApi';
import type { TicketBook } from '@/api/ticketBookApi';
import { Button } from '@/components/common/Button';
import { Text } from '@/components/common/Text';
import { EmptyTicketBook } from '@/components/icons/EmptyTicketBook';
import { GRAY1, GRAY2, GRAY4, NAVY } from '@/constants/colors';

interface TicketBookListProps {
  ticketBooks: TicketBook[];
  onSelect: (id: number) => void;
}

// 웹 ticketBook/TicketBookList.jsx, TicketBookItem.jsx, EmptyTicketBookList.jsx.
// 웹은 책등 색을 포스터에서 뽑지만, 앱에서는 티켓북 표지와 같은 남색으로 통일
export function TicketBookList({ ticketBooks, onSelect }: TicketBookListProps) {
  return (
    <FlatList
      data={ticketBooks}
      numColumns={2}
      keyExtractor={({ id }) => String(id)}
      columnWrapperStyle={styles.columns}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <View style={styles.empty}>
          <EmptyTicketBook />
          <Text weight="BOLD" style={styles.emptyTitle}>
            기록된 공연이 없어요
          </Text>
          <Text size={12} color={GRAY4}>
            내가 본 공연을 티켓북으로 남겨 추억해보세요
          </Text>
          <Button
            title="공연 기록하고 티켓북 만들기"
            size={12}
            style={styles.emptyButton}
            onPress={() => router.navigate('/search')}
          />
        </View>
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" style={styles.item} onPress={() => onSelect(item.id)}>
          <View style={styles.book}>
            <View style={styles.spine} />
            <Image
              source={getPosterSource(item.performanceId)}
              recyclingKey={String(item.id)}
              style={styles.poster}
              transition={150}
            />
          </View>
          <Text size={12} weight="MEDIUM" numberOfLines={2}>
            {item.performanceName}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 32, paddingVertical: 20, gap: 28 },
  columns: { gap: 16 },
  item: { width: '47.5%', gap: 10 },
  book: { flexDirection: 'row', height: 200 },
  spine: {
    width: 10,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    backgroundColor: NAVY,
  },
  poster: {
    flex: 1,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    borderRightWidth: 2,
    borderRightColor: GRAY2,
    backgroundColor: GRAY1,
  },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyTitle: { marginTop: 26, marginBottom: 8 },
  emptyButton: { height: 40, marginTop: 16, borderRadius: 30 },
});
