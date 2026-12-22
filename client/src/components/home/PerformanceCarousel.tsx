import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { getPosterSource, type Performance } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { GRAY1 } from '@/constants/colors';

const SIDE_PADDING = 18;
const GAP = 12;
// 웹 slick 설정과 같이 한 화면에 3.2개가 보이도록 함
const SLIDES_TO_SHOW = 3.2;

interface PerformanceCarouselProps {
  title: string;
  performances: Performance[];
}

// 웹 main/Carousel.jsx
export function PerformanceCarousel({ title, performances }: PerformanceCarouselProps) {
  const { width } = useWindowDimensions();
  const slideWidth = (width - SIDE_PADDING * 2) / SLIDES_TO_SHOW;

  return (
    <View>
      <Text size={16} weight="BOLD" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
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
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginHorizontal: SIDE_PADDING, marginBottom: 10 },
  list: { paddingHorizontal: SIDE_PADDING, gap: GAP },
  poster: { width: '100%', height: 132, borderRadius: 10, backgroundColor: GRAY1 },
  name: { marginTop: 7 },
});
