import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  getFavoriteGenresApi,
  getMyLikePerformanceApi,
  getPosterSource,
} from '@/api/performanceApi';
import { BackHeader } from '@/components/common/BackHeader';
import { Button } from '@/components/common/Button';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { GRAY0, GRAY1, GRAY3, GRAY5, NAVY, WHITE } from '@/constants/colors';
import { GENRE_MAP } from '@/constants/content';
import { useFocusFetch } from '@/hooks/useFocusFetch';
import { useAppSelector } from '@/store/store';

const MAX_PERFORMANCES = 6;

const fetchPreference = async () => {
  const [genres, likes] = await Promise.all([getFavoriteGenresApi(), getMyLikePerformanceApi()]);
  return {
    data: {
      genres: genres.data.map((genre) => GENRE_MAP[genre] ?? genre),
      likes: [...likes.data].reverse(), // 최근에 저장한 공연부터
    },
  };
};

// 웹 pages/Preference.jsx. 웹은 예시 값만 보여주는 화면이라 실제 데이터로 채웠다.
// "보고싶은 배우" 는 배우를 등록하는 화면이 없어 제외
export default function PreferenceScreen() {
  const username = useAppSelector((state) => state.user.value.username);
  const { data, failed, retry } = useFocusFetch(fetchPreference);

  return (
    <View style={styles.screen}>
      <BackHeader title="내 취향" />
      {data ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text size={16} weight="BOLD">
              나만의 뮤지컬 취향을 저장하세요
            </Text>
            <Text style={styles.description}>
              {username}님의 취향을 기억해 작품을 추천해드릴게요
            </Text>
            <View style={styles.summary}>
              <Text color={WHITE}>내 취향 요약</Text>
              <SummaryRow
                emoji="🎭"
                label="관심 장르"
                value={data.genres.join(', ') || '아직 분석 전이에요'}
              />
              <SummaryRow emoji="🎟️" label="관심 작품" value={`${data.likes.length}개`} />
            </View>
            <Button
              title={data.genres.length > 0 ? '작품 더 고르고 취향 업데이트' : '취향 분석하러 가기'}
              size={14}
              style={styles.button}
              onPress={() => router.push('/onboarding')}
            />
          </View>

          {data.genres.length > 0 && (
            <View style={styles.section}>
              <Text size={16} weight="BOLD">
                좋아하는 장르
              </Text>
              <View style={styles.chips}>
                {data.genres.map((genre) => (
                  <View key={genre} style={styles.chip}>
                    <Text size={12} weight="BOLD" color={WHITE}>
                      {genre}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {data.likes.length > 0 && (
            <View style={styles.section}>
              <View style={styles.row}>
                <Text size={16} weight="BOLD">
                  관심 있는 작품
                </Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={12}
                  onPress={() => router.push('/favorite')}>
                  <Text color={GRAY5} style={styles.more}>
                    전체 보기
                  </Text>
                </Pressable>
              </View>
              <View style={styles.grid}>
                {data.likes.slice(0, MAX_PERFORMANCES).map(({ id, performanceName }) => (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityLabel={performanceName}
                    style={styles.item}
                    onPress={() =>
                      router.push({
                        pathname: '/performance/[performanceId]',
                        params: { performanceId: id },
                      })
                    }>
                    <Image source={getPosterSource(id)} style={styles.poster} transition={150} />
                    <Text size={12} weight="MEDIUM" numberOfLines={1} style={styles.name}>
                      {performanceName}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      ) : (
        <LoadState error={failed ? '취향을 불러오지 못했어요' : undefined} onRetry={retry} />
      )}
    </View>
  );
}

function SummaryRow({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.emoji}>
        <Text size={20}>{emoji}</Text>
      </View>
      <View style={styles.summaryText}>
        <Text weight="SEMIBOLD" color={GRAY3}>
          {label}
        </Text>
        <Text size={15} weight="BOLD" color={WHITE}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GRAY0 },
  content: { gap: 16, paddingBottom: 40 },
  section: { paddingHorizontal: 26, paddingVertical: 24, backgroundColor: WHITE },
  description: { marginTop: 4 },
  summary: { gap: 14, marginTop: 24, padding: 24, borderRadius: 16, backgroundColor: NAVY },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  summaryText: { flex: 1, gap: 2 },
  emoji: {
    width: 36,
    height: 36,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(247, 247, 247, 0.45)',
  },
  button: { marginTop: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  chip: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 32, backgroundColor: NAVY },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  more: { textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, marginHorizontal: -8, rowGap: 16 },
  item: { width: '33.33%', paddingHorizontal: 8 },
  poster: { width: '100%', height: 132, borderRadius: 10, backgroundColor: GRAY1 },
  name: { marginTop: 4 },
});
