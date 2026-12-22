import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { NAVY } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';

// musee://oauth/redirected/kakao?code=... 딥링크로 들어오는 카카오 로그인 콜백
export default function KakaoRedirectScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { handleOAuthKakao } = useAuth();

  useEffect(() => {
    if (code) {
      handleOAuthKakao(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={NAVY} />
    </View>
  );
}
