import { Tabs } from 'expo-router/js-tabs';

import { Header } from '@/components/common/Header';
import { HomeIcon } from '@/components/icons/navigation/HomeIcon';
import { MypageIcon } from '@/components/icons/navigation/MypageIcon';
import { SearchIcon } from '@/components/icons/navigation/SearchIcon';
import { TicketIcon } from '@/components/icons/navigation/TicketIcon';
import { GRAY3, WHITE } from '@/constants/colors';

// 웹 Navigation.jsx 의 하단 4탭(홈/검색/티켓북/마이페이지)
// 아이콘 SVG 안에 라벨 글자가 들어 있어서 tabBarShowLabel 은 끔
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        header: () => <Header />,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: WHITE,
          borderTopColor: GRAY3,
          borderTopWidth: 1,
        },
        // 라벨이 포함된 아이콘(37pt)이 기본 칸(28pt)보다 커서 위로 밀리므로 칸을 맞추고 내린다
        tabBarIconStyle: { height: 37, marginTop: 5 },
        sceneStyle: { backgroundColor: WHITE },
      }}>
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <HomeIcon selected={focused} /> }}
      />
      <Tabs.Screen
        name="search"
        options={{ tabBarIcon: ({ focused }) => <SearchIcon selected={focused} /> }}
      />
      <Tabs.Screen
        name="ticket"
        options={{ tabBarIcon: ({ focused }) => <TicketIcon selected={focused} /> }}
      />
      <Tabs.Screen
        name="mypage"
        options={{ tabBarIcon: ({ focused }) => <MypageIcon selected={focused} /> }}
      />
    </Tabs>
  );
}
