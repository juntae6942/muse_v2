import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { BackHeader } from '@/components/common/BackHeader';
import { CreateTicketIcon } from '@/components/icons/CreateTicketIcon';

// 웹 detail/DetailHeader.jsx: 뒤로 가기, 티켓북 작성
export function DetailHeader({ performanceId }: { performanceId: string }) {
  return (
    <BackHeader>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="티켓북 작성"
        hitSlop={12}
        onPress={() =>
          router.push({
            pathname: '/ticket-book/create/[performanceId]',
            params: { performanceId },
          })
        }>
        <CreateTicketIcon />
      </Pressable>
    </BackHeader>
  );
}
