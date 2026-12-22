# Musee client (React Native)

[MUSEE-kopis/front](https://github.com/MUSEE-kopis/front) 웹 디자인을 바탕으로 만드는 모바일 앱입니다.

- iOS 전용 · Expo SDK 58 · React Native 0.88 · TypeScript
- 라우팅: Expo Router (`src/app` 파일 기반)
- 상태: Redux Toolkit + redux-persist (AsyncStorage)
- API: axios (`src/api`), 경로는 `src/constants/api.ts`

## 실행

Node.js 22.13 이상이 필요합니다. nvm 을 쓰면 `nvm use` 로 `.nvmrc` 버전을 사용할 수 있습니다.

```bash
npm install
cp .env.example .env      # EXPO_PUBLIC_API_BASE_URL=http://<PC IP>:8080
npx expo start            # 터미널에서 i 를 누르면 iOS 시뮬레이터, 또는 iPhone 의 Expo Go 로 QR 스캔
```

iOS 시뮬레이터는 macOS + Xcode 가 필요합니다. 네이티브 모듈을 추가한 뒤에는 Expo Go 대신 `npx expo run:ios` 로 개발 빌드를 써야 합니다.

실기기에서는 `localhost` 가 폰 자신을 가리키므로, 백엔드 주소에 PC 의 LAN IP 를 넣어야 합니다.

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
```

## 폴더 구조

```
src/
├── app/                      # 화면(라우트). 파일 하나 = 화면 하나
│   ├── _layout.tsx           # 폰트 로딩, Redux Provider, 로그인 가드
│   ├── (tabs)/               # 하단 탭: 홈 · 검색 · 티켓북 · 마이페이지
│   ├── login.tsx
│   ├── oauth/redirected/kakao.tsx
│   ├── performance/[performanceId].tsx
│   ├── ticket-book/...
│   └── shared/...
├── api/                      # 백엔드 호출 함수
├── components/
│   ├── common/               # Text, Button, Input, Header ...
│   └── icons/                # react-native-svg 아이콘
├── constants/                # colors, typography, api, content
├── hooks/
└── store/                    # Redux store, slices
assets/
├── fonts/                    # Pretendard (OFL)
├── images/                   # 로그인/티켓북 이미지 (웹 public/assets 에서 가져옴)
└── icons/                    # 웹 src/assets/icons 의 SVG/PNG 원본
```

## 웹 → 모바일 화면 매핑

| 웹 경로 | 웹 파일 | 모바일 라우트 | 상태 |
| --- | --- | --- | --- |
| `/login` | `pages/Login.jsx` | `login` | ✅ 이식 |
| `/oauth/redirected/kakao` | `KakaoRedirectPage.jsx` | `oauth/redirected/kakao` | ✅ 이식 |
| `/` | `pages/Main.jsx` | `(tabs)/index` | ✅ 이식 (`/performances/custom` 목록은 백엔드에 API 가 없어 제외) |
| `/search` | `pages/Search.jsx` | `(tabs)/search` | ✅ 이식 |
| `/ticket` | `pages/TicketBook.jsx` | `(tabs)/ticket` | ✅ 이식 |
| `/mypage` | `pages/Mypage.jsx` | `(tabs)/mypage` | ✅ 이식 |
| `/detail` | `pages/Detail.jsx` | `performance/[performanceId]` | ✅ 이식 |
| `/favorite` | `pages/Favorite.jsx` | `favorite` | ✅ 이식 |
| `/onboarding` | `pages/Onboarding.jsx` | `onboarding` | ✅ 이식 |
| `/preference` | `pages/Preference.jsx` | `preference` | ✅ 이식 (배우 등록 화면이 없어 "보고싶은 배우" 제외) |
| `/book-detail/:id` | `pages/TicketBookDetail.jsx` | `ticket-book/[ticketBookId]` | ✅ 이식 |
| `/create-book/:id` | `pages/CreateBook.jsx` | `ticket-book/create/[performanceId]` | ✅ 이식 |
| `/search-cast-member/:id` | `pages/SearchCastMembers.jsx` | 작성 화면의 출연자 선택 창 | ✅ 이식 (배우 검색 API 가 없어 공연 출연진에서 고르거나 직접 추가) |
| `/ticketBooks/share/:id` | `pages/SharedBook.jsx` | `shared/[id]` | ✅ 이식 |
| `/shared-book-detail/:id` | `pages/SharedTicketBookDetail.jsx` | `shared/book/[ticketBookId]` | ✅ 이식 |

웹과 달라진 점
- 카카오 로그인은 `expo-web-browser` 인증 창으로 엽니다. 카카오는 http/https Redirect URI 만 허용하므로 백엔드 `/oauth/redirected/kakao` 가 콜백을 받아 `musee://oauth/redirected/kakao` 로 넘깁니다. 로그인마다 만든 `state` 가 그대로 돌아왔는지 확인하고, 밖에서 열린 콜백 딥링크는 무시합니다. 앱 scheme 이 필요하므로 Expo Go 대신 `npx expo run:ios` 개발 빌드로 테스트합니다.
- 공연 상세는 웹에서 `/detail` + location state 로 넘겼지만, 모바일은 `performance/[performanceId]` 경로 파라미터로 받습니다.
- 공유 링크는 백엔드 `/share/{identifier}` 페이지 주소이고, 그 페이지의 버튼이 `musee://shared/{identifier}` 로 앱을 엽니다. "나만 보기" 티켓북은 공유되지 않습니다.
- 포스터 이미지는 blob 대신 `getPosterSource()` 로 URL + 토큰 헤더를 `expo-image` 에 넘깁니다.
- SVG 아이콘은 `react-native-svg` 컴포넌트로 옮기거나(`components/icons`), `expo-image` 로 바로 띄울 수 있습니다.

## TODO

- [ ] 토큰을 `expo-secure-store` 로 옮길지 검토 (현재는 웹과 같이 persist 스토어에 보관)

