import { uuid } from 'expo';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/common/Header';
import { Text } from '@/components/common/Text';
import { API_BASE_URL, KAKAO_APP_REDIRECT_URI } from '@/constants/api';
import { useAuth } from '@/hooks/useAuth';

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
  const { handleOAuthKakao } = useAuth();

  // 카카오 → 백엔드(/oauth/redirected/kakao) → 앱 딥링크 순으로 돌아오며, 인증 창이 결과 URL 을 넘겨줌
  // state 는 이 앱이 시작한 로그인의 결과가 맞는지 확인하는 일회용 값
  const handleLogin = async () => {
    const state = uuid.v4().toLowerCase();
    const result = await WebBrowser.openAuthSessionAsync(
      `${API_BASE_URL}/oauth/kakao?state=${state}`,
      KAKAO_APP_REDIRECT_URI,
    );
    // 사용자가 인증 창을 직접 닫은 경우
    if (result.type !== 'success') return;

    const params = Linking.parse(result.url).queryParams ?? {};
    const { code, error } = params;
    if (typeof code === 'string' && params.state === state) {
      await handleOAuthKakao(code);
    } else if (error !== 'access_denied') {
      Alert.alert('로그인에 실패했어요', '잠시 후 다시 시도해 주세요.');
    }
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
