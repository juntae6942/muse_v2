import { Image } from 'expo-image';
import { router, useCanGoBack } from 'expo-router';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { BackIcon } from '@/components/icons/BackIcon';
import { PerformancePicker } from '@/components/onboarding/PerformancePicker';
import { ViewerTypeStep } from '@/components/onboarding/ViewerTypeStep';
import { GRAY1, GRAY2, NAVY } from '@/constants/colors';
import { useOnboarding, type OnboardingStep } from '@/hooks/useOnboarding';

const QUESTION_STEPS: OnboardingStep[] = ['nickname', 'type', 'pick1', 'pick2'];
const NICKNAME_MAX_LENGTH = 10;

const TICKETBOOKS = [
  require('../../assets/images/loginTicketbook1.png'),
  require('../../assets/images/loginTicketbook2.png'),
  require('../../assets/images/loginTicketbook3.png'),
  require('../../assets/images/loginTicketbook4.png'),
];

// 웹 pages/Onboarding.jsx
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const canGoBack = useCanGoBack();
  const onboarding = useOnboarding();
  const { step, setStep, required, picked } = onboarding;
  const nickname = onboarding.nickname.trim();
  const padding = { paddingTop: insets.top, paddingBottom: insets.bottom + 16 };

  if (step === 'saving') {
    return (
      <View style={[styles.screen, padding]}>
        <Text size={18} weight="SEMIBOLD" style={styles.message}>
          이제, 모든 준비가 끝났어요!{'\n'}
          {nickname}님을 위한 추천 작품을 정리 중이에요
        </Text>
        <LoadState
          error={onboarding.saveFailed ? '취향을 저장하지 못했어요' : undefined}
          onRetry={onboarding.save}
        />
      </View>
    );
  }

  if (step === 'done') {
    return (
      <View style={[styles.screen, padding]}>
        <Text size={18} weight="SEMIBOLD" style={styles.message}>
          취향에 맞는 뮤지컬 작품을 추천받고,{'\n'}감동적인 순간은 기록으로 남겨 간직해보세요
        </Text>
        <View style={styles.ticketbooks}>
          {TICKETBOOKS.map((source, index) => (
            <Image key={index} source={source} style={styles.ticketbook} contentFit="contain" />
          ))}
        </View>
        <Button
          title="내 취향인 뮤지컬 둘러보러 가기"
          size={18}
          style={styles.finish}
          onPress={() => router.dismissTo('/')}
        />
      </View>
    );
  }

  const index = QUESTION_STEPS.indexOf(step);
  const picking = step === 'pick1' || step === 'pick2';
  const canGoNext =
    step === 'nickname'
      ? nickname.length > 0 && nickname.length <= NICKNAME_MAX_LENGTH
      : step === 'type'
        ? onboarding.viewerType !== null
        : !onboarding.loading && picked.length === required;

  const goBack = () => (index === 0 ? router.back() : setStep(QUESTION_STEPS[index - 1]));
  const goNext = () => {
    if (step === 'pick2') onboarding.save();
    else setStep(QUESTION_STEPS[index + 1]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        {/* 가입 직후에는 돌아갈 화면이 없다 */}
        {(index > 0 || canGoBack) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            hitSlop={12}
            onPress={goBack}>
            <BackIcon />
          </Pressable>
        )}
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${QUESTION_STEPS.length}단계 중 ${index + 1}단계`}
          style={styles.progress}>
          <View
            style={[styles.bar, { width: `${((index + 1) / QUESTION_STEPS.length) * 100}%` }]}
          />
        </View>
      </View>

      <ScrollView
        key={step} // 단계가 바뀌면 맨 위부터 보여준다
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        {step === 'nickname' && (
          <>
            <Text size={16} weight="MEDIUM" style={styles.title}>
              반가워요!{'\n'}앞으로 어떻게 불러드릴까요?
            </Text>
            <Text size={12} style={styles.label}>
              닉네임
            </Text>
            <Input
              accessibilityLabel="닉네임"
              placeholder={`${NICKNAME_MAX_LENGTH}자 이내`}
              maxLength={NICKNAME_MAX_LENGTH}
              style={styles.input}
              value={onboarding.nickname}
              onChangeText={onboarding.setNickname}
            />
          </>
        )}

        {step === 'type' && (
          <>
            <Text size={16} weight="MEDIUM" style={[styles.title, styles.gap]}>
              {nickname}님은 어떤 유형인지 선택해주세요
            </Text>
            <ViewerTypeStep selected={onboarding.viewerType} onSelect={onboarding.setViewerType} />
          </>
        )}

        {picking && (
          <>
            <Text size={16} weight="MEDIUM" style={styles.title}>
              관심 있는 뮤지컬을 {required || 4}개 {step === 'pick2' && '더 '}골라주세요!
            </Text>
            <Text style={[styles.subtitle, styles.gap]}>
              {nickname}님의 뮤지컬 취향을 알아가는 중이에요
            </Text>
            {onboarding.loading ? (
              <LoadState
                error={onboarding.loadFailed ? '공연을 불러오지 못했어요' : undefined}
                onRetry={onboarding.retryLoad}
              />
            ) : (
              <PerformancePicker
                performances={onboarding.pagePerformances}
                picked={picked}
                onToggle={onboarding.togglePick}
              />
            )}
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={picking && required > 0 ? `다음 (${picked.length}/${required})` : '다음'}
          disabled={!canGoNext}
          onPress={goNext}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, height: 47, paddingHorizontal: 18 },
  progress: { flex: 1, height: 5, borderRadius: 20, backgroundColor: GRAY2, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 5, backgroundColor: NAVY },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 32, paddingBottom: 24 },
  title: { lineHeight: 24 },
  subtitle: { marginTop: 8 },
  gap: { marginBottom: 32 },
  label: { marginTop: 48, marginBottom: 14 },
  input: { height: 50, borderRadius: 10, backgroundColor: GRAY1 },
  footer: { paddingHorizontal: 18, paddingTop: 12 },
  message: { marginTop: 100, textAlign: 'center', lineHeight: 30 },
  ticketbooks: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  ticketbook: { flex: 1, aspectRatio: 86 / 114 },
  finish: { height: 65, marginHorizontal: 18 },
});
