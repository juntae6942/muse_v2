import { StyleSheet, View } from 'react-native';

import type { Review } from '@/api/reviewApi';
import { Text } from '@/components/common/Text';
import { StarIcon } from '@/components/icons/StarIcon';
import { GRAY2, GRAY4, GRAY5 } from '@/constants/colors';

// 웹 detail/Review.jsx
export function ReviewList({ reviews }: { reviews: Review[] | null }) {
  if (!reviews?.length) {
    return (
      <Text color={GRAY5} style={styles.empty}>
        {reviews ? '아직 등록된 후기가 없어요' : '후기를 불러오지 못했어요'}
      </Text>
    );
  }

  return reviews.map((review, index) => (
    // 백엔드가 후기 ID 를 주지 않아 순서를 key 로 사용
    <View key={index} style={styles.review}>
      <Text weight="MEDIUM">{review.username || '회원'}</Text>
      <View style={styles.stars} accessible accessibilityLabel={`별점 ${review.star ?? 0}점`}>
        {Array.from({ length: review.star ?? 0 }, (_, star) => (
          <StarIcon key={star} />
        ))}
      </View>
      {!!review.castMembers && (
        <Text size={12} color={GRAY4}>
          {review.castMembers}
        </Text>
      )}
      {!!review.content && <Text style={styles.content}>{review.content}</Text>}
    </View>
  ));
}

const styles = StyleSheet.create({
  empty: { paddingVertical: 60, textAlign: 'center' },
  review: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: GRAY2,
  },
  stars: { flexDirection: 'row', gap: 3 },
  content: { lineHeight: 20 },
});
