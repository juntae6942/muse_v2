import { AUTH_URL } from '@/constants/api';

import { del, get, patch } from './base';

export interface UserInfo {
  username: string;
  userTier: string; // NEWBIE | LOVER | MANIA
  tierImageUrl: string;
}

export const getOAuthKakaoApi = (code: string) => get(AUTH_URL.kakao, { params: { code } });

export const getUserInfoApi = () => get<UserInfo>(AUTH_URL.userInfo);

export const patchUserNicknameApi = (nickname: string) => patch(AUTH_URL.nickname(nickname));

export const deleteUserApi = () => del(AUTH_URL.deleteUser);
