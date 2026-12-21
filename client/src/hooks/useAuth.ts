import { router } from 'expo-router';

import { getOAuthKakaoApi, getUserInfoApi } from '@/api/authApi';
import { login, logout, setToken, type UserState } from '@/store/slices/userSlice';
import { useAppDispatch } from '@/store/store';

interface KakaoLoginResponse {
  token: string;
  isNewUser: boolean;
}

export const useAuth = () => {
  const dispatch = useAppDispatch();

  const handleOAuthKakao = async (code: string) => {
    try {
      const response = await getOAuthKakaoApi(code);
      const { token, isNewUser } = response.data as KakaoLoginResponse;
      dispatch(setToken(token));
      const userData = await getUserInfoApi();
      dispatch(login({ ...(userData.data as Omit<UserState, 'token'>), token }));
      router.replace(isNewUser ? '/onboarding' : '/');
    } catch (error) {
      console.error(error);
      router.replace('/login');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return { handleOAuthKakao, handleLogout };
};
