import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { getPosterSource } from '@/api/performanceApi';
import type { TicketBook } from '@/api/ticketBookApi';
import { EmptyState } from '@/components/common/EmptyState';
import { Text } from '@/components/common/Text';
import { EmptyTicketBook } from '@/components/icons/EmptyTicketBook';
import { GRAY1, GRAY2 } from '@/constants/colors';
import { usePosterColor } from '@/hooks/usePosterColor';

// 책등은 포스터 대표색으로 칠한다
function Spine({ performanceId }: { performanceId: number }) {
  const { color } = usePosterColor(performanceId);
  return <View style={[styles.spine, { backgroundColor: color }]} />;
}

interface TicketBookListProps {
  ticketBooks: TicketBook[];
  onSelect: (id: number) => void;
  empty?: ReactElement;
}

// 웹 ticketBook/TicketBookList.jsx, TicketBookItem.jsx, EmptyTicketBookList.jsx
export function TicketBookList({ ticketBooks, onSelect, empty }: TicketBookListProps) {
  return (
    <FlatList
      data={ticketBooks}
      numColumns={2}
      keyExtractor={({ id }) => String(id)}
      columnWrapperStyle={styles.columns}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        empty ?? (
          <EmptyState
            icon={<EmptyTicketBook />}
            title="기록된 공연이 없어요"
            description="내가 본 공연을 티켓북으로 남겨 추억해보세요"
            buttonTitle="공연 기록하고 티켓북 만들기"
            onPress={() => router.navigate('/search')}
          />
        )
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" style={styles.item} onPress={() => onSelect(item.id)}>
          <View style={styles.book}>
            <Spine performanceId={item.performanceId} />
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
  },
  poster: {
    flex: 1,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    borderRightWidth: 2,
    borderRightColor: GRAY2,
    backgroundColor: GRAY1,
  },
});
