# Junjak Design System

Junjak Design System(J-DS)은 React와 Vue 3 앱에서 폼, 탐색 메뉴, 데이터 표, 지도, 차트를 만들 때 쓰는 컴포넌트 라이브러리입니다. NiVoca 화면에서 출발했고, 앱마다 색상과 문구를 바꿔 쓸 수 있습니다. [Storybook에서 컴포넌트 보기](https://design-system.jun-devlog.win/) · [Fieldnote 브랜드 적용 예제](https://design-system.jun-devlog.win/?path=/story/examples-fieldnote-brand-theme--default)

- 앱에 도입하려면 [첫 입력 필드 만들기](#첫-입력-필드-만들기)부터 시작하세요.
- 화면을 구현할 때는 [용도별 컴포넌트](#용도별-컴포넌트)와 [아이콘 사용 규약](#아이콘-사용-규약)을 참고하세요.
- J-DS 소스를 수정하려면 [로컬 Storybook 실행하기](#로컬-storybook-실행하기)를 따라 하세요.

## GitHub Packages 연결하기

앱 저장소의 `.npmrc`에 다음 한 줄을 추가하세요. React, Vue, CSS 패키지는 모두 GitHub 조직 `Junjak-Personal`에서 관리합니다.

```ini
@junjak-personal:registry=https://npm.pkg.github.com
```

로컬에서는 아래 명령으로 로그인하세요. 사용자 이름에는 GitHub 아이디를, 비밀번호에는 `read:packages` 권한이 있는 personal access token (classic)을 입력하세요. 해당 GitHub 계정에 패키지 읽기 권한이 필요합니다.

```sh
npm login --scope=@junjak-personal --auth-type=legacy --registry=https://npm.pkg.github.com
```

pic-blog처럼 다른 저장소의 GitHub Actions에서 설치하려면 각 패키지의 **Package settings → Manage Actions access**에서 앱 저장소에 Read 권한을 부여하세요. 앱 워크플로에 `permissions: packages: read`와 체크아웃용 `contents: read`를 지정하세요. `actions/setup-node`의 `scope`는 `@junjak-personal`, `registry-url`은 `https://npm.pkg.github.com`으로 설정하고 설치 단계의 `NODE_AUTH_TOKEN`에 `${{ secrets.GITHUB_TOKEN }}`을 전달하세요.

## Vue와 Nuxt에서 사용하기

Vue 3와 Nuxt에서는 `@junjak-personal/design-system-vue`를 설치하세요. 폼, 태그, 알림, 탐색, 표, 모션은 패키지 루트에서 가져옵니다. Leaflet 지도는 `/maps`, Mapbox GL 지도는 `/mapbox`, Apache ECharts는 `/charts`, NiVoca 패턴은 `/nivoca`를 사용하세요. [Vue 설치와 사용 예제](./packages/vue/README.md)

## 첫 입력 필드 만들기

아래 예제는 React 앱에 「작업 공간 이름」 필드를 표시합니다. 시작하기 전에 앱의 `react`와 `react-dom` 버전이 모두 `^19.3.1` 범위인지 확인하세요.

앱 디렉터리에서 React 패키지를 설치하세요.

```sh
pnpm add --save-exact @junjak-personal/design-system@0.8.0
```

앱의 진입점에서 `styles.css`를 한 번 불러오세요. 이 파일에는 Tailwind 유틸리티와 Pretendard JP 글꼴이 들어 있습니다. 아래 `Settings`를 화면에 렌더링하세요.

```tsx
import { DesignTheme, TextField } from '@junjak-personal/design-system'
import '@junjak-personal/design-system/styles.css'

export function Settings() {
  return (
    <DesignTheme
      locale="ko"
      appearance="system"
      brand={{
        primary: '#26624c',
        onPrimary: '#ffffff',
        accent: { light: '#206348', dark: '#91d4b6' },
      }}
    >
      <TextField name="workspace" label="작업 공간 이름" required />
    </DesignTheme>
  )
}
```

「작업 공간 이름」 필드에 글자를 입력해 보세요. 기기의 화면 모드를 바꾸면 `appearance="system"`을 설정한 영역도 함께 바뀝니다.

| 바꾸려는 항목 | `DesignTheme` 설정 |
| --- | --- |
| 화면 모드 | `appearance`에 `light`, `dark`, `system` 중 하나를 지정합니다. |
| 주요 버튼 색상 | `brand.primary`는 버튼 배경색, `brand.onPrimary`는 버튼 글자색입니다. |
| 강조색 | `brand.accent.light`와 `brand.accent.dark`에 각 화면 모드의 강조색을 지정합니다. |
| 언어 | `locale`은 한국어 `ko`, 영어 `en`, 일본어 `ja`를 지원합니다. 입력 필드의 `label`처럼 앱에서 전달하는 문구는 앱에서 번역하세요. |

## 용도별 컴포넌트

| 용도 | 주요 컴포넌트 |
| --- | --- |
| 폼·검색 | `TextField`, `TextareaField`, `SelectField`, `TimeField`, `SwitchRow`, `SegmentedControl`, `SearchField`, `DatePicker`, `DateTimeSheet`, `DateRangePicker`, `CheckboxList`, `NumberInput` |
| 페이지 레이아웃 | `Header`, `Footer`, `PageLayout` |
| 앱 화면 | `AppShell`, `AppHeader`, `ActionBar`, `AdaptiveDialog`, `FeedbackState` |
| 프로모션 | `PromotionHeader`, `PromotionHero`, `PromotionFeature`, `PromotionCta`, `PromotionFooter`, `PromotionDownloadLink`, `DeviceFrame` |
| 데이터 | `DataTable`, `Pagination`, `DescriptionList`, `StatCard` |
| 기본 부품 | `Button`, `Input`, `Badge`, `Card`와 카드 슬롯 |
| NiVoca 제품 패턴 | `@junjak-personal/design-system/nivoca`의 `NivocaPromotionPage`, `WordCard`, `DailyQuiz`, `OcrTextEditor`, `OcrWordList`, `OcrResultOverlay` |

앱 셸은 컨테이너 폭이 640px 미만일 때 하단 메뉴, 640px부터 아이콘 레일, 900px부터 사이드바를 표시합니다. Storybook의 언어·테마 도구로 각 예제를 확인할 수 있습니다.

### 아이콘 사용 규약

아래 크기 토큰과 `size="icon-touch"`는 `0.6.0`부터 사용할 수 있습니다. `0.5.0`에서 같은 크기가 필요하면 `size="icon"` 버튼에 `className="size-11"`을, 안쪽 아이콘에 `className="size-5"`를 지정하세요.

Material Symbols에서 필요한 아이콘만 가져와 Iconify로 표시하세요. 한 툴바나 목록 안에서는 모서리 모양을 통일하세요. 예를 들어 북마크는 선택 전에는 외곽선, 선택 후에는 같은 모양의 채움 아이콘을 씁니다. Rounded 계열을 고르면 그룹 전체에 적용하세요.

| 용도 | 크기 토큰 | 기본값 |
| --- | --- | --- |
| 작은 보조 표시, 조밀한 컨트롤 안의 글리프 | `--ds-icon-compact` | 12px |
| 본문 옆, 일반 버튼 안, 행 끝의 화살표 | `--ds-icon-inline` | 16px |
| 행의 대표 아이콘, 모바일 헤더·툴바 버튼 안 | `--ds-icon-control` | 20px |
| 빈 화면·결과 화면의 주요 상태 | `--ds-icon-feature` | 24px |
| 모바일 단독 아이콘 버튼의 터치 영역 | `--ds-icon-target` | 44 × 44px |

| 사용자가 하는 일 | 표시 방법 |
| --- | --- |
| 현재 창 닫기 / 이전 화면으로 돌아가기 | 닫기는 `close`, 뒤로 가기는 `arrow-back`을 씁니다. |
| 편집 취소 / 항목 삭제 | 「취소」, 「변경 사항 버리기」, 「단어장 삭제」처럼 버튼에 결과를 적습니다. |
| 목록에서 상세 열기 | 열 수 있는 행에만 `chevron-right`를 붙입니다. 오른쪽에서 왼쪽으로 읽는 화면(RTL)에서는 이동 화살표의 방향을 바꿉니다. |
| 옵션 선택 / 작업 성공 확인 | 선택한 옵션에는 `check`를 씁니다. 성공을 알릴 때는 `check-circle-outline`와 결과 문구를 함께 표시합니다. 경고와 오류에도 상태 색상과 문구를 함께 씁니다. |

아이콘은 부모의 글자색을 따릅니다. 모바일 헤더와 툴바의 아이콘 전용 버튼에는 `variant="ghost"`와 `size="icon-touch"`를 쓰세요. 버튼의 배경이나 테두리로 누를 수 있는 영역을 표시하세요.

- 버튼 이름(`aria-label`)에는 「검색 열기」처럼 동작을 적으세요. 툴바에서는 같은 문구를 `Tooltip`에 전달하세요.
- 버튼 이름이나 옆의 텍스트가 아이콘의 뜻을 이미 설명하면 SVG에 `aria-hidden="true"`를 지정하세요. 아이콘만으로 정보를 전달할 때는 설명을 표시하거나 `role="img"`와 접근 가능한 이름을 지정하세요.
- 토글 버튼은 이름을 유지하고 `aria-pressed`로 선택 상태를 알리세요. [Storybook 아이콘 가이드](https://design-system.jun-devlog.win/?path=/story/foundation-tokens--icons)에서 북마크 버튼을 눌러 확인할 수 있습니다. [TDS의 아이콘 버튼 사용 기준](https://tossmini-docs.toss.im/tds-mobile/components/icon-button/)

## 기능별 사용법

### Zod와 TanStack Form으로 폼 검증하기

이메일 오류를 첫 제출 때 표시하고, 사용자가 값을 고치면 오류를 갱신하는 예제입니다.

앱에서 `pnpm add @tanstack/react-form zod`를 실행하세요. 이메일 형식을 검사하는 Zod 스키마를 `validators.onDynamic`에 연결하고, `TextField`에 첫 번째 오류 문구를 전달하세요.

```tsx
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { Button, TextField } from '@junjak-personal/design-system'

const schema = z.object({ email: z.email('이메일 주소를 확인하세요.') })

export function EmailForm({ save }: { save: (email: string) => Promise<void> }) {
  const form = useForm({
    defaultValues: { email: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmit: ({ value }) => save(value.email),
  })

  return (
    <form noValidate onSubmit={event => { event.preventDefault(); void form.handleSubmit() }}>
      <form.Field name="email">{field => (
        <TextField name={field.name} label="이메일" type="email" required
          value={field.state.value} onBlur={field.handleBlur}
          onChange={event => field.handleChange(event.currentTarget.value)}
          error={field.state.meta.errors[0]?.message} />
      )}</form.Field>
      <Button type="submit">저장</Button>
    </form>
  )
}
```

이메일을 비우고 「저장」을 누르면 「이메일 주소를 확인하세요.」가 나타납니다. 올바른 주소를 입력하면 오류가 사라지고 다시 제출할 수 있습니다.

연락처 예제는 이름의 앞뒤 공백을 제거한 뒤 제출하고 이메일과 선택 사항인 URL을 검증합니다. 작업 공간 설정은 일일 요약이 켜져 있을 때만 알림 시간을 요구합니다. [연락처 구현](./src/components/forms/input-collection.stories.tsx) · [작업 공간 설정 구현](./src/components/forms/settings.stories.tsx)

### 저장 결과를 메시지로 표시하기

저장 버튼을 누르면 「저장 중…」을 표시하고, 저장이 끝나면 같은 메시지의 내용을 바꿉니다. `DesignTheme` 안에서 `FeedbackProvider`로 화면을 감싸세요. 하위 컴포넌트에서 `useMessage()`를 호출하세요.

```tsx
import { Button, FeedbackProvider, useMessage } from '@junjak-personal/design-system'

function SaveButton({ save }: { save: () => Promise<void> }) {
  const message = useMessage()
  async function handleSave() {
    const pending = message.loading('저장 중…')
    try {
      await save()
      pending.update('저장했어요.', { type: 'success' })
    } catch {
      pending.update('저장에 실패했어요.', { type: 'error', durationMs: 0 })
    }
  }
  return <Button onClick={handleSave}>저장</Button>
}

export function Editor({ save }: { save: () => Promise<void> }) {
  return <FeedbackProvider><SaveButton save={save} /></FeedbackProvider>
}
```

| 표시할 내용 | 호출 방법 | 기본 동작 |
| --- | --- | --- |
| 짧은 작업 결과 | `message.success('저장했어요.')` | 4초 후 닫힙니다. |
| 진행 중인 작업 | `message.loading('저장 중…')` | 완료 시 반환값의 `update()`로 결과를 표시하거나 `destroy()`로 닫으세요. |
| 제목과 본문이 있는 알림 | `const notification = useNotification()`으로 얻은 객체에서 `notification.create({ title, content })` 호출 | 기본값은 직접 닫기입니다. |

두 훅은 `info`, `success`, `warning`, `error`를 제공합니다. 자동으로 닫을 시간을 밀리초 단위로 지정하려면 `durationMs`를 쓰세요. 액션 버튼이 있는 알림은 사용자가 조작할 때까지 표시합니다. 개별 항목은 `update()`와 `destroy()`로, 같은 종류의 모든 항목은 `destroyAll()`로 관리하세요. 알림 기록과 읽음 상태는 앱에서 저장하세요.

### 지도에 여행 경로 표시하기

앱에서 `pnpm add leaflet@^1.9.4`를 실행하세요. Leaflet과 J-DS의 CSS를 불러오고, `/maps`에서 `RouteMap`을 가져오세요. Vite와 TypeScript를 함께 쓰는 앱에서 CSS import에 타입 오류가 발생하면 앱의 `tsconfig.json`에 `vite/client` 타입을 포함하세요.

```tsx
import 'leaflet/dist/leaflet.css'
import '@junjak-personal/design-system/styles.css'
import { RouteMap } from '@junjak-personal/design-system/maps'

export function Walk() {
  return <RouteMap label="우에노 산책" stops={[
    { id: 'park', label: '우에노 공원', latitude: 35.7146, longitude: 139.7730 },
    { id: 'pond', label: '시노바즈 연못', latitude: 35.7105, longitude: 139.7701 },
  ]} />
}
```

지도를 열면 공원과 연못에 번호 마커가 나타납니다. 연못 마커를 누르면 목록에서도 연못이 선택됩니다.

### Mapbox GL에서 같은 경로 표시하기

`pnpm add mapbox-gl@^3.36.1`을 실행하고 아래 컴포넌트에 같은 `stops`와 `route`를 전달하세요. Mapbox가 제공하는 스타일에는 앱 도메인에서 사용할 수 있는 공개 토큰이 필요합니다. 지도별로 토큰을 전달할 수 있습니다.

```tsx
import { MapboxRouteMap } from '@junjak-personal/design-system/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'

// 기존 stops 배열을 재사용합니다.
<MapboxRouteMap label="산책 경로" stops={stops} accessToken={publicMapboxToken}
  mapStyle="mapbox://styles/mapbox/streets-v12" />
```

`mapStyle`은 스타일 URL 또는 Mapbox 스타일 객체를 받습니다. `selectedId`와 `onSelect`로 핀과 장소 목록의 선택을 동기화하세요. [Mapbox GL JS 문서](https://docs.mapbox.com/mapbox-gl-js/api/map/)

- 장소마다 고유한 `id`를 지정하세요. 기본 경로는 `stops` 배열 순서대로 장소를 직선으로 잇습니다.
- 사진을 찍은 순서나 실제 이동 경로를 보여주려면 `route`에 좌표 배열을 전달하세요. 선택한 장소의 상세 화면을 열려면 `onSelect`로 ID를 받고 `selectedId`로 선택을 유지하세요.
- 기본 배경은 OpenStreetMap 표준 타일입니다. 다른 타일을 쓰려면 `tiles`에 `url`, `attribution`과 필요한 경우 `maxZoom`을 지정하세요. [OpenStreetMap 타일 이용 정책](https://operations.osmfoundation.org/policies/tiles/)

### 복습 카드 수를 막대 차트로 표시하기

앱에서 `pnpm add echarts@^6.1.0`을 실행하세요. 앱 진입점에서 J-DS의 `styles.css`를 불러온 뒤 `/charts`에서 `EChart`를 가져오세요. 아래 예제는 월요일부터 수요일까지의 카드 수를 표시합니다. 높이는 `style`이나 `className`으로 조정하세요.

```tsx
import { EChart } from '@junjak-personal/design-system/charts'

export function ReviewChart() {
  return <EChart label="요일별 복습 카드 수. 월요일 18장, 화요일 24장, 수요일 21장."
    option={{
      xAxis: { type: 'category', data: ['월', '화', '수'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [18, 24, 21] }],
    }} />
}
```

로컬 Storybook의 **UI → Data → Chart Atlas**에서 데이터 시각화 28종을 전환할 수 있습니다. 그래프 27종에 예시 데이터 표가 있고, KPI 카드는 `StatCard`로 현재 값과 비교 기준을 표시합니다.

### 시음 노트에 향·맛 프로필 표시하기

`TastingProfileChart`는 `beer`, `whisky`, `sake`에 맞춰 향과 맛·질감 항목을 표시합니다. 중심에서 멀리 뻗은 부채꼴일수록 향이 강합니다. 0은 해당 향이나 맛을 느끼지 못했다는 기록입니다. 평가하지 않은 항목은 객체에서 생략하세요. 아래 값은 사용 예시입니다.

```tsx
import { TastingProfileChart } from '@junjak-personal/design-system/charts'

<TastingProfileChart label="니혼슈 시음 노트" beverage="sake"
  attributes={[{ group: 'aroma', key: 'yuzu', label: '유자' }]}
  scores={{ floral: 4, fruit: 3, rice: 2, umami: 4, yuzu: 3 }}
  notes={{ floral: '오렌지꽃', fruit: '잘 익은 배' }} />
```

맥주는 향 10종과 맛·질감 6종을 각각 기록합니다. 헤이지 IPA의 열대과일 향과 쓴맛, 스타우트의 로스팅 향과 바디, 헤페바이젠의 바나나·정향 향과 탄산감을 독립적으로 비교할 수 있습니다. Storybook의 세 스타일 점수는 시음 예시입니다. [Brewers Association 2026 스타일 가이드](https://www.brewersassociation.org/edu/brewers-association-beer-style-guidelines/) · [미우라 브루어리 제품 노트](https://miura-brewery.com/beers/)

위스키는 셰리 캐스크, 버번, 피티드 몰트 예시에서 말린 과일·캐러멜·스모크 향을 비교할 수 있습니다. 입안을 감싸는 오일리함, 알코올의 온감, 여운의 길이에는 각각 강도와 메모를 남길 수 있습니다. [맥캘란 셰리 오크](https://www.themacallan.com/en-sg/single-malt-scotch-whisky/sherry-oak-12-years-old) · [버팔로 트레이스 버번](https://www.buffalotracedistillery.com/our-brands/bourbon/buffalo-trace-bourbon/) · [아드벡 우거다일](https://www.ardbeg.com/en-gb/products/ardbeg-uigeadail)

니혼슈는 준마이 긴조의 과실 향, 기모토 준마이의 찐 쌀·유제품 향, 숙성 고슈의 견과·말린 과일 향을 예시로 제공합니다. 각 예시의 강도와 좌표는 가상의 시음 기록입니다. [겟케이칸 긴조향 연구](https://www.gekkeikan.co.jp/RD/keyword/ginjoka/) · [다이시치 기모토](https://www.daishichi.com/en/story/) · [일본주조조합중앙회 향미 가이드](https://japansake.or.jp/sake/en/basic/what-does-sake-taste-like/)

`/charts`에서 `BeerHopProfile`과 `WhiskyTastingTimeline`을 단독으로 가져올 수 있습니다. 맥주는 홉 향(`scores.hopAroma`)과 체감 쓴맛(`scores.bitterness`)을 각각 0–5로 기록합니다. 값이 없으면 미기록입니다. 위스키는 `nose`, `palate`, `finish`에 노즈(향), 팔레트(입안에서 느끼는 맛과 질감), 피니시(삼킨 뒤의 여운)를 기록합니다. React에서는 맥주의 `scores`와 `onScoresChange`, 위스키의 `value`와 `onValueChange`를 연결하세요. 통합 차트에서는 `whiskyStageNotes`와 `onWhiskyStageNotesChange`를 사용합니다.

니혼슈는 「맛과 질감」에 5×5 표를 표시합니다. `sakePoint`의 `x`는 1(달콤함)에서 5(드라이함)까지, `y`는 1(가벼움)에서 5(진함)까지입니다. 새 좌표에는 `axes: 'dryness-body'`가 포함됩니다. 기존의 향 기준 좌표는 새 표에서 미기록으로 표시합니다. 위치를 편집하고 복원하려면 `onSakePointChange`를 연결하고 좌표를 시음 기록에 함께 저장하세요.

앱에서 향이나 맛·질감을 추가하려면 `attributes`와 `onAttributesChange`를 연결하세요. 편집 중 제거한 항목은 차트와 목록에서 숨겨집니다. 같은 그룹에 같은 이름을 다시 추가하면 기존 점수와 메모를 복원합니다. 다음에 열 때도 같은 기록을 보려면 `attributes`, `scores`, `notes`를 함께 저장하세요.

강도와 메모를 편집하려면 앱의 상태 갱신 함수를 `onScoresChange`, `onNotesChange`에 연결하세요. 강도는 0–5이며, 메모는 항목별 자유 입력입니다. 예제의 향미 분류는 시음 기록용으로 구성했습니다. [BJCP 맥주 가이드](https://styles.bjcp.org/bjcp-2021-beer/12/12c-english-ipa) · [글렌모렌지 테이스팅 노트](https://www.glenmorangie.com/en-us/products/glenmorangie-astar) · [일본주조조합중앙회 니혼슈 향미 가이드](https://japansake.or.jp/sake/en/basic/what-does-sake-taste-like/)

## 로컬 Storybook 실행하기

저장소 루트에서 의존성을 설치하고 개발 서버를 실행하세요.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

브라우저에서 [로컬 Storybook](http://localhost:6012/)을 여세요. 사이드바에서 예제를 고르고 툴바에서 언어와 테마를 바꿀 수 있습니다.

## 테스트와 빌드

개발 서버가 실행 중이면 새 터미널을 열고 저장소 루트에서 필요한 명령을 실행하세요.

| 목적 | 명령 | 결과 |
| --- | --- | --- |
| 전체 테스트 | `pnpm test` | Vite+의 Vitest가 단위 테스트와 헤드리스 Chromium 브라우저 테스트를 실행합니다. Chromium을 처음 준비할 때는 `pnpm exec playwright install chromium`을 먼저 실행하세요. |
| React·Vue 공개 API 대조 | `pnpm check:parity` | 두 패키지의 런타임·타입 내보내기를 비교하고, 서로 다른 시간대에서 SSR과 하이드레이션 후 선택·초기화·시트 확정·취소 동작을 검증합니다. |
| Vue 어댑터 검증 | `pnpm test:vue` | 서버가 렌더링한 화면에서 키보드 선택, 포털 테마, 시트 적용·취소와 포커스 복귀를 확인합니다. |
| 단위 테스트만 실행 | `pnpm test:unit` | 브라우저 없이 실행합니다. |
| Ego Lite로 테스트 | `pnpm test:ego` | 설치된 Ego Lite의 별도 작업 공간에서 테스트한 뒤 그 공간을 닫습니다. |
| 배포 파일 생성 | `pnpm build:site` | 타입 검사와 빌드 후 Storybook을 `storybook-static/`에 생성합니다. |

Storybook에서 `verification` 태그를 선택하면 검색 실행, 폼 저장과 복구, 탐색과 포커스 이동 예제를 찾을 수 있습니다.

정적 서버 설정은 `deploy/`에 있습니다. `www/current`에 카탈로그를 두고 `docker compose up -d`로 실행합니다. 기본 수신 주소는 `127.0.0.1:7777`입니다. 기존 앱이 사용하는 `0.6.0` 이하 tarball은 서버의 `www/packages/`에 보관합니다.

## 패키지 발행하기

릴리스할 패키지의 `package.json` 버전을 올리고 변경 사항을 `main`에 반영하세요. GitHub의 **Actions → Publish GitHub Package → Run workflow**에서 `main`과 패키지(`react`, `styles`, `vue`)를 선택하세요. 워크플로는 테스트와 빌드 후 선택한 패키지를 GitHub Packages에 발행합니다. 알파 버전에는 `alpha`, 정식 버전에는 `latest` 태그를 붙입니다. 첫 발행 후 조직의 Packages에서 가시성이 **Private**인지 확인하세요.

## 디자인 출처와 라이선스

NiVoca 랜딩의 `Hero.astro`, `Feature.astro`, `DeviceFrame.astro`, `CtaBand.astro`와 공개 앱 이미지를 기준으로 랜딩 패턴을 만들었습니다. 앱은 Flutter의 `lib/theme`, `lib/ui/core/widgets`, `lib/ui/quiz`, `lib/ui/game_ocr`를 참고했습니다. Storybook 예제는 메모리의 샘플 데이터로 동작합니다.

폰트, Material Symbols, shadcn/ui의 라이선스는 [licenses](./licenses)에 있습니다.
