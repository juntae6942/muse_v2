import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { getUserInfoApi } from '@/api/authApi';
import { Text } from '@/components/common/Text';
import { GoIcon } from '@/components/icons/GoIcon';
import { NicknameEditIcon } from '@/components/icons/NicknameEditIcon';
import { NicknameDialog } from '@/components/mypage/NicknameDialog';
import { GRAY5 } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { setUserInfo } from '@/store/slices/userSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';

const CONTACT_URL = 'https://www.notion.so/MUSEE-11b0cdd700f78074b473f3759010de3e?pvs=4';

const NEWBIE_IMAGE = require('../../../assets/images/tier/newbie.png');
const TIER_IMAGE: Record<string, number> = {
  NEWBIE: NEWBIE_IMAGE,
  LOVER: require('../../../assets/images/tier/lover.png'),
  MANIA: require('../../../assets/images/tier/mania.png'),
};

// 웹 pages/Mypage.jsx
export default function MypageScreen() {
  const dispatch = useAppDispatch();
  const { username, userTier } = useAppSelector((state) => state.user.value);
  const { handleLogout, handleDeleteAccount } = useAuth();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 등급은 티켓북을 쓰면 바뀌므로 들어올 때마다 새로 받는다. 실패하면 저장된 값을 그대로 보여준다
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getUserInfoApi()
        .then(({ data }) => {
          if (active) dispatch(setUserInfo(data));
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [dispatch]),
  );

  const confirmLogout = () =>
    Alert.alert('로그아웃하시겠어요?', undefined, [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: handleLogout },
    ]);

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await handleDeleteAccount();
      Alert.alert('탈퇴가 완료됐어요', '그동안 뮤즈를 이용해 주셔서 감사합니다.');
    } catch {
      setDeleting(false);
      Alert.alert('탈퇴하지 못했어요', '잠시 후 다시 시도해 주세요.');
    }
  };

  const confirmDeleteAccount = () =>
    Alert.alert(
      '정말 탈퇴하시겠어요?',
      '티켓북과 후기, 사진, 저장한 공연, 취향 정보가 모두 삭제되고 되돌릴 수 없어요.',
      [
        { text: '취소', style: 'cancel' },
        { text: '탈퇴', style: 'destructive', onPress: deleteAccount },
      ],
    );

  const links = [
    { title: '내 취향', onPress: () => router.push('/preference') },
    { title: '저장한 공연', onPress: () => router.push('/favorite') },
    { title: '문의하기', onPress: () => WebBrowser.openBrowserAsync(CONTACT_URL) },
    { title: '로그아웃', onPress: confirmLogout },
  ];

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <Image
          source={TIER_IMAGE[userTier] ?? NEWBIE_IMAGE}
          accessibilityLabel={`내 등급 ${userTier}`}
          style={styles.tier}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${username}, 닉네임 수정`}
          hitSlop={12}
          style={styles.name}
          onPress={() => setEditing(true)}>
          <Text weight="BOLD">{username}</Text>
          <NicknameEditIcon />
        </Pressable>
        <View style={styles.links}>
          {links.map(({ title, onPress }) => (
            <Pressable key={title} accessibilityRole="button" style={styles.link} onPress={onPress}>
              <Text weight="MEDIUM" color={GRAY5}>
                {title}
              </Text>
              <GoIcon />
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={deleting}
          hitSlop={12}
          style={styles.deleteAccount}
          onPress={confirmDeleteAccount}>
          <Text size={12} color={GRAY5} style={styles.deleteAccountText}>
            {deleting ? '탈퇴하는 중…' : '회원 탈퇴'}
          </Text>
        </Pressable>
      </ScrollView>
      {/* ScrollView 안에 두면 키보드가 떠 있을 때 첫 터치가 키보드만 닫는다 */}
      {editing && <NicknameDialog username={username} onClose={() => setEditing(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 32 },
  tier: { width: 179, height: 233 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  links: { width: '100%', marginTop: 40 },
  deleteAccount: { alignSelf: 'flex-start', marginTop: 24 },
  deleteAccountText: { textDecorationLine: 'underline' },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
  },
});
