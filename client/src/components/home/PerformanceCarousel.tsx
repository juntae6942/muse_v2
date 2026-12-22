import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { getPosterSource, type Performance } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { GoIcon } from '@/components/icons/GoIcon';
import { GRAY1, GRAY5 } from '@/constants/colors';
import type { PerformanceListKind } from '@/constants/content';

const SIDE_PADDING = 18;
const GAP = 12;
// 웹 slick 설정과 같이 한 화면에 3.2개가 보이도록 함
const SLIDES_TO_SHOW = 3.2;

interface PerformanceCarouselProps {
  title: string;
  /** 전체보기를 눌렀을 때 열 목록 */
  kind: PerformanceListKind;
  performances: Performance[];
  /** 제목 아래에 개막일을 보여준다 */
  showOpening?: boolean;
}

// '2027-01-16' → '1.16 개막'
const formatOpening = (startDate: string) => {
  const [, month, day] = startDate.split('-').map(Number);
  return `${month}.${day} 개막`;
};

// 웹 main/Carousel.jsx
export function PerformanceCarousel({
  title,
  kind,
  performances,
  showOpening,
}: PerformanceCarouselProps) {
  const { width } = useWindowDimensions();
  const slideWidth = (width - SIDE_PADDING * 2) / SLIDES_TO_SHOW;

  return (
    <View>
      <View style={styles.header}>
        <Text size={16} weight="BOLD" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title} 전체보기`}
          hitSlop={12}
          style={styles.all}
          onPress={() => router.push({ pathname: '/performances/[kind]', params: { kind } })}>
          <Text size={12} color={GRAY5}>
            전체보기
          </Text>
          <GoIcon />
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={performances}
        keyExtractor={(performance) => String(performance.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        snapToInterval={slideWidth}
        decelerationRate="fast"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.performanceName}
            style={{ width: slideWidth - GAP }}
            onPress={() =>
              router.push({
                pathname: '/performance/[performanceId]',
                params: { performanceId: item.id },
              })
            }>
            <Image source={getPosterSource(item.id)} style={styles.poster} transition={150} />
            <Text size={12} weight="MEDIUM" numberOfLines={1} style={styles.name}>
              {item.performanceName}
            </Text>
            {showOpening && (
              <Text size={11} color={GRAY5} style={styles.opening}>
                {formatOpening(item.startDate)}
              </Text>
            )}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: SIDE_PADDING,
    marginRight: 8, // 전체보기는 목록보다 오른쪽 끝에 가깝게 둔다
    marginBottom: 10,
  },
  title: { flex: 1 },
  all: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  list: { paddingHorizontal: SIDE_PADDING, gap: GAP },
  poster: { width: '100%', height: 132, borderRadius: 10, backgroundColor: GRAY1 },
  name: { marginTop: 7 },
  opening: { marginTop: 3 },
});
