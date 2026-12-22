import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { getPosterSource } from '@/api/performanceApi';
import { BLACK, GRAY1, WHITE } from '@/constants/colors';
import { usePosterColor } from '@/hooks/usePosterColor';

interface TicketProps {
  performanceId: number;
  width: number;
}

// 포스터 아래에 바코드가 붙은 세로 티켓 (84 x 193 비율)
export function Ticket({ performanceId, width }: TicketProps) {
  const { color, light } = usePosterColor(performanceId);

  return (
    <View style={{ width, borderRadius: width * 0.05, overflow: 'hidden' }}>
      <Image
        source={getPosterSource(performanceId)}
        style={{ width, height: width * 1.77, backgroundColor: GRAY1 }}
      />
      <View style={[styles.barcode, { height: width * 0.52, backgroundColor: color }]}>
        <Image
          source={require('../../../assets/images/ticketbook/BarcodeImage.png')}
          contentFit="contain"
          tintColor={light ? BLACK : WHITE}
          style={{ width: width * 0.86, height: width * 0.38 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barcode: { alignItems: 'center', justifyContent: 'center' },
});
