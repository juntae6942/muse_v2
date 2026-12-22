import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/common/Header';
import { Text } from '@/components/common/Text';
import { API_BASE_URL } from '@/constants/api';

const TICKETBOOKS = [
  require('../../assets/images/loginTicketbook1.png'),
  require('../../assets/images/loginTicketbook2.png'),
  require('../../assets/images/loginTicketbook3.png'),
  require('../../assets/images/loginTicketbook4.png'),
  require('../../assets/images/loginTicketbook5.png'),
];

const RANKS = [
  require('../../assets/images/rank1st_mania.png'),
  require('../../assets/images/rank2nd_lover.png'),
  require('../../assets/images/rank3rd_newbie.png'),
];

// 웹 pages/Login.jsx 를 옮긴 화면. 캐러셀은 우선 가로 스크롤로 대체
export default function LoginScreen() {
  const insets = useSafeAreaInsets();

  const handleLogin = () => {
    // TODO: 모바일 카카오 로그인 방식 확정 후 교체
    //  (expo-auth-session/expo-web-browser 로 인증 세션 열기, 또는 카카오 네이티브 SDK)
    //  백엔드 리다이렉트 URI 를 musee://oauth/redirected/kakao 로 받을 수 있게 맞춰야 함
    Linking.openURL(`${API_BASE_URL}/oauth/kakao`);
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View style={styles.section}>
          <Text logo size={20} style={styles.padded}>
            Muse Your Experience
          </Text>
          <Text style={[styles.padded, styles.description]}>
            내 뮤지컬 취향을 분석해{'\n'}나만을 위한 맞춤형 작품 추천을 제공해요 🎵
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {TICKETBOOKS.map((source, index) => (
              <Image key={index} source={source} style={styles.ticketbook} />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text logo size={20} style={[styles.padded, styles.right]}>
            Memories in Motion
          </Text>
          <Text style={[styles.padded, styles.description, styles.right]}>
            뮤즈만의 특별한 티켓북에 공연을 기록하고{'\n'}오늘의 감동을 오래도록 추억해요
          </Text>
          <View style={styles.memoriesWrapper}>
            <Image
              source={require('../../assets/images/loginMemories.png')}
              style={styles.memories}
              contentFit="contain"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text logo size={20} style={styles.padded}>
            Maximize Your Moments
          </Text>
          <Text style={[styles.padded, styles.description]}>
            더 많은 티켓북 기록을 남길수록{'\n'}더 높은 등급의 티켓을 얻을 수 있어요✨
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {RANKS.map((source, index) => (
              <Image key={index} source={source} style={styles.rank} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      <Pressable style={[styles.kakaoButton, { bottom: 25 + insets.bottom }]} onPress={handleLogin}>
        <Image source={require('../../assets/images/kakao.png')} style={styles.kakaoIcon} />
        <Text weight="BOLD">카카오 계정으로 3초만에 로그인</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  section: { marginTop: 72 },
  padded: { marginHorizontal: 18 },
  right: { textAlign: 'right' },
  description: { marginTop: 16, marginBottom: 21, lineHeight: 20 },
  row: { gap: 8, paddingHorizontal: 18 },
  ticketbook: { width: 86, height: 114, borderRadius: 3 },
  memoriesWrapper: { marginTop: -20, paddingLeft: 26, paddingRight: 32 },
  memories: { width: '100%', aspectRatio: 335 / 207 },
  rank: { width: 101, height: 131 },
  kakaoButton: {
    position: 'absolute',
    left: 18,
    right: 18,
    height: 58,
    borderRadius: 30,
    backgroundColor: '#FEE500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kakaoIcon: { width: 20, height: 20, marginRight: 8 },
});
