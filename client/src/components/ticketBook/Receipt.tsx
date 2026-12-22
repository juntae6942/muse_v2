import { ImageBackground } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { TicketBook } from '@/api/ticketBookApi';
import { Text } from '@/components/common/Text';
import { StarIcon } from '@/components/icons/StarIcon';
import { GRAY3, NAVY } from '@/constants/colors';
import { formatDateTime, parseViewDate } from '@/utils/date';

// 영수증 이미지(946x1585) 안의 좌표. 화면 크기에 맞춰 줄여서 쓴다
const IMAGE = { width: 946, height: 1585 };
const LINES = { left: 185, right: 200, top: 285, height: 45 };
const REVIEW = { left: 78, right: 200, top: 565, height: 375 };
const STARS = { left: 43, right: 165, top: 990 };

interface ReceiptProps {
  ticketBook: TicketBook;
  width: number;
}

// 웹 bookDetail/Receipt.jsx(작게), modal/ReceiptModal.jsx(크게)
export function Receipt({ ticketBook, width }: ReceiptProps) {
  const scale = width / IMAGE.width;
  const { viewDate, performanceName, venue, reviewResponse } = ticketBook;
  const star = reviewResponse.star ?? 0;
  const fontSize = 27 * scale;

  return (
    <ImageBackground
      source={require('../../../assets/images/ticketbook/receiptSmall.png')}
      style={{ width, height: IMAGE.height * scale }}>
      <View
        style={[
          styles.absolute,
          { left: LINES.left * scale, right: LINES.right * scale, top: LINES.top * scale },
        ]}>
        {[
          formatDateTime(parseViewDate(viewDate)),
          performanceName,
          venue,
          reviewResponse.castMembers,
        ].map((value, index) => (
          <Text
            key={index}
            allowFontScaling={false}
            numberOfLines={1}
            size={fontSize}
            style={{ height: LINES.height * scale, lineHeight: LINES.height * scale }}>
            {value}
          </Text>
        ))}
      </View>
      <Text
        allowFontScaling={false}
        numberOfLines={9}
        size={fontSize}
        style={[
          styles.absolute,
          {
            left: REVIEW.left * scale,
            right: REVIEW.right * scale,
            top: REVIEW.top * scale,
            height: REVIEW.height * scale,
            lineHeight: 41 * scale,
          },
        ]}>
        {reviewResponse.content}
      </Text>
      <View
        accessible
        accessibilityLabel={`별점 ${star}점`}
        style={[
          styles.absolute,
          styles.stars,
          {
            left: STARS.left * scale,
            right: STARS.right * scale,
            top: STARS.top * scale,
            gap: 14 * scale,
          },
        ]}>
        {[1, 2, 3, 4, 5].map((value) => (
          <StarIcon key={value} size={60 * scale} color={value <= star ? NAVY : GRAY3} />
        ))}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  absolute: { position: 'absolute' },
  stars: { flexDirection: 'row', justifyContent: 'center' },
});
