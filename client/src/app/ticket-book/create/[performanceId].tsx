import DateTimePicker from '@react-native-community/datetimepicker';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getPosterSource } from '@/api/performanceApi';
import { BackHeader } from '@/components/common/BackHeader';
import { Button } from '@/components/common/Button';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { CalendarIcon } from '@/components/icons/CalendarIcon';
import { CastIcon } from '@/components/icons/CastIcon';
import { GenreIcon } from '@/components/icons/GenreIcon';
import { MapIcon } from '@/components/icons/MapIcon';
import { ReviewIcon } from '@/components/icons/ReviewIcon';
import { StarIcon } from '@/components/icons/StarIcon';
import { CastDialog } from '@/components/ticketBook/CastDialog';
import { GenreDialog } from '@/components/ticketBook/GenreDialog';
import { PhotoPicker } from '@/components/ticketBook/PhotoPicker';
import { BLACK, GRAY1, GRAY2, GRAY3, GRAY4, NAVY } from '@/constants/colors';
import { GENRE_MAP } from '@/constants/content';
import { FONT_FAMILY } from '@/constants/typography';
import { useTicketBookForm } from '@/hooks/useTicketBookForm';

const MAX_CONTENT = 255; // 백엔드 review.content 컬럼 길이

interface RowProps {
  icon: ReactNode;
  children: ReactNode;
  onPress?: () => void;
}

function Row({ icon, children, onPress }: RowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessible={Boolean(onPress)}
      disabled={!onPress}
      style={styles.row}
      onPress={onPress}>
      <View style={styles.rowIcon}>{icon}</View>
      <View style={styles.rowContent}>{children}</View>
    </Pressable>
  );
}

// 웹 pages/CreateBook.jsx. ticketBookId 가 넘어오면 수정 화면이 된다
export default function CreateTicketBookScreen() {
  const { performanceId, ticketBookId } = useLocalSearchParams<{
    performanceId: string;
    ticketBookId?: string;
  }>();
  const { status, performance, form, saving, canSave, change, addPhotos, removePhoto, save, retry } =
    useTicketBookForm(performanceId, ticketBookId);
  const [dialog, setDialog] = useState<'cast' | 'genre' | null>(null);
  const insets = useSafeAreaInsets();
  const closeDialog = () => setDialog(null);

  // 기본 동작은 커서가 있는 첫 줄만 보여줘서, 키보드가 뜨면 후기 칸 전체가 보이게 올린다
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const reviewY = useRef(0);
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      if (inputRef.current?.isFocused()) scrollRef.current?.scrollTo({ y: reviewY.current });
    });
    return () => subscription.remove();
  }, []);

  return (
    <View style={styles.screen}>
      <BackHeader title={ticketBookId ? '티켓북 수정' : '티켓북 만들기'} />
      {status !== 'ready' || !performance ? (
        <LoadState
          error={status === 'error' ? '공연 정보를 불러오지 못했어요' : undefined}
          onRetry={retry}
        />
      ) : (
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          <View style={styles.top}>
            <Image source={getPosterSource(performance.id)} style={styles.poster} />
            <Text weight="BOLD" style={styles.name}>
              {performance.performanceName}
            </Text>
          </View>

          <Row icon={<CalendarIcon />}>
            <DateTimePicker
              mode="datetime"
              display="compact"
              locale="ko-KR"
              themeVariant="light"
              accentColor={NAVY}
              value={form.viewDate}
              onValueChange={(_, viewDate) => change({ viewDate })}
            />
          </Row>
          <Row icon={<MapIcon />}>
            <Text>{performance.venue}</Text>
          </Row>
          <Row icon={<CastIcon />} onPress={() => setDialog('cast')}>
            <Text color={form.cast.length ? BLACK : GRAY4}>
              {form.cast.join(', ') || '출연자를 선택해주세요 (선택)'}
            </Text>
          </Row>
          {/* 백엔드에 장르를 조회하거나 고치는 API 가 없어 처음 작성할 때만 입력받는다 */}
          {!ticketBookId && (
            <Row icon={<GenreIcon />} onPress={() => setDialog('genre')}>
              <Text color={form.genres.length ? BLACK : GRAY4}>
                {form.genres.map((genre) => GENRE_MAP[genre]).join(', ') ||
                  '공연 장르를 선택해주세요'}
              </Text>
            </Row>
          )}

          <View
            style={styles.review}
            onLayout={({ nativeEvent }) => {
              reviewY.current = nativeEvent.layout.y;
            }}>
            <View style={styles.reviewHeader}>
              <View style={styles.rowIcon}>
                <ReviewIcon />
              </View>
              <Text style={styles.reviewTitle}>후기</Text>
              <Text size={12} color={GRAY4}>
                {form.visible ? '모두에게 공개' : '나만 보기'}
              </Text>
              <Switch
                accessibilityLabel="후기 공개"
                trackColor={{ true: NAVY }}
                value={form.visible}
                onValueChange={(visible) => change({ visible })}
              />
            </View>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  accessibilityRole="button"
                  accessibilityLabel={`별점 ${star}점`}
                  accessibilityState={{ selected: form.star === star }}
                  hitSlop={4}
                  onPress={() => change({ star })}>
                  <StarIcon size={32} color={star <= form.star ? NAVY : GRAY2} />
                </Pressable>
              ))}
            </View>
            <TextInput
              ref={inputRef}
              multiline
              accessibilityLabel="후기 내용"
              maxLength={MAX_CONTENT}
              placeholder="공연을 보며 느꼈던 것, 기억에 남았던 것들을 기록해보세요. 좋았던 장면, 넘버, 무대 연출, 출연진들의 합, 다양한 감상을 솔직하게 남겨 오늘을 추억하세요 :)"
              placeholderTextColor={GRAY3}
              style={styles.input}
              value={form.content}
              onChangeText={(content) => change({ content })}
            />
            <Text size={12} color={GRAY4} style={styles.count}>
              {form.content.length}/{MAX_CONTENT}
            </Text>
          </View>

          <View style={styles.bottom}>
            <PhotoPicker photos={form.photos} onAdd={addPhotos} onRemove={removePhoto} />
            <Button
              title={saving ? '저장하는 중...' : '티켓북 저장하기'}
              disabled={!canSave}
              onPress={save}
            />
          </View>

          <CastDialog
            visible={dialog === 'cast'}
            candidates={performance.castMembers.map(({ name }) => name)}
            selected={form.cast}
            onChange={(cast) => change({ cast })}
            onClose={closeDialog}
          />
          <GenreDialog
            visible={dialog === 'genre'}
            genres={form.genres}
            onSave={(genres) => {
              change({ genres });
              closeDialog();
            }}
            onClose={closeDialog}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { alignItems: 'center', gap: 12, paddingTop: 12, paddingBottom: 24, paddingHorizontal: 18 },
  poster: { width: 166, height: 226, borderRadius: 16, backgroundColor: GRAY1 },
  name: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    marginHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: GRAY2,
  },
  rowIcon: { width: 36 },
  rowContent: { flex: 1, alignItems: 'flex-start', paddingVertical: 8 },
  review: { paddingHorizontal: 18, paddingTop: 12 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reviewTitle: { flex: 1, marginLeft: -8 },
  stars: { flexDirection: 'row', gap: 6, marginVertical: 14 },
  input: {
    minHeight: 140,
    padding: 14,
    borderRadius: 10,
    backgroundColor: GRAY1,
    fontFamily: FONT_FAMILY.LIGHT,
    fontSize: 14,
    lineHeight: 21,
    color: BLACK,
    textAlignVertical: 'top',
  },
  count: { textAlign: 'right', marginTop: 6 },
  bottom: { paddingHorizontal: 18, paddingTop: 20, gap: 24 },
});
