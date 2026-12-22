import { Redirect } from 'expo-router';

import { useAppSelector } from '@/store/store';

// 로그인 결과는 login.tsx 의 인증 창이 직접 받는다. 이 딥링크가 밖에서 열렸다면
// 앱이 시작한 로그인이 아니므로 code 를 쓰지 않는다 (남의 계정으로 로그인시키는 링크 방지)
export default function KakaoRedirectScreen() {
  const isLoggedIn = useAppSelector((state) => Boolean(state.user.value.token));

  return <Redirect href={isLoggedIn ? '/' : '/login'} />;
}
