import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Text } from '@/components/common/Text';
import { NAVY, WHITE } from '@/constants/colors';

const KAKAO_CHANNEL_URL = 'https://pf.kakao.com/_LxmcAn';

// 웹 main/Banner.jsx: 누르면 예매 오픈 알림을 받는 카카오톡 채널로 이동
export function Banner() {
  return (
    <Pressable
      accessibilityRole="link"
      style={styles.container}
      onPress={() => WebBrowser.openBrowserAsync(KAKAO_CHANNEL_URL)}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id="banner" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={NAVY} />
            <Stop offset="1" stopColor="#0052A9" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#banner)" />
      </Svg>
      {/* 여백을 container 에 주면 Svg 의 100% 가 여백만큼 작아져 안쪽 View 에 둠 */}
      <View style={styles.content}>
        <Text size={16} color={WHITE}>
          기다렸던 공연, 놓치지 않도록
        </Text>
        <View style={styles.row}>
          <Text size={16} weight="SEMIBOLD" color={WHITE}>
            예매 오픈 알림 신청하기
          </Text>
          <Image
            source={require('../../../assets/icons/BannerArrow.png')}
            style={styles.arrow}
            contentFit="contain"
            contentPosition="right"
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { height: 100 },
  content: { flex: 1, paddingHorizontal: 18, justifyContent: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  arrow: { flex: 1, maxWidth: 175, height: 12 },
});
