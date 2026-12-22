import { StyleSheet, View } from 'react-native';

import type { PerformanceDetail } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { GRAY0, GRAY4 } from '@/constants/colors';

const formatDate = (date: string) => date.replaceAll('-', '.');

// 웹 detail/Info.jsx
export function PerformanceInfo({ performance }: { performance: PerformanceDetail }) {
  const { startDate, endDate, venue, performanceTime, limitAge, castMembers, entertainment } =
    performance;
  const period =
    startDate === endDate
      ? formatDate(startDate)
      : `${formatDate(startDate)} ~ ${formatDate(endDate)}`;
  const rows = [
    { label: '공연 기간', value: period },
    { label: '공연장', value: venue },
    // 웹에는 '러닝 타임'으로 표시되지만 실제 값은 공연 요일과 시간
    { label: '공연 시간', value: performanceTime },
    { label: '관람 연령', value: limitAge },
  ];

  return (
    <View>
      <View style={styles.summary}>
        {rows.map(({ label, value }) => (
          <View key={label} style={styles.row}>
            <Text size={13} weight="MEDIUM" color={GRAY4} style={styles.label}>
              {label}
            </Text>
            <Text size={13} style={styles.value}>
              {value?.trim() || '정보 없음'}
            </Text>
          </View>
        ))}
      </View>
      <Section title="출연자">
        {castMembers.map(({ name }) => name).join(', ') || '아직 등록된 출연자가 없어요'}
      </Section>
      <Section title="제작사">{entertainment?.trim() || '정보 없음'}</Section>
    </View>
  );
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <View style={styles.section}>
      <Text size={13} weight="BOLD">
        {title}
      </Text>
      <Text size={13} style={styles.paragraph}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { backgroundColor: GRAY0, paddingHorizontal: 18, paddingVertical: 14, gap: 10 },
  row: { flexDirection: 'row', gap: 20 },
  label: { width: 56 },
  value: { flex: 1, lineHeight: 18 },
  section: { paddingHorizontal: 18, paddingVertical: 14, gap: 8 },
  paragraph: { lineHeight: 20 },
});
