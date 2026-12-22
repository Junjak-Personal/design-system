# J-DS for Vue 3

Vue 3와 Nuxt에서 J-DS 컴포넌트를 사용합니다. 패키지 루트는 버튼, 태그, 입력 폼, 알림, 탐색, 표, 문서, 설정, 모션과 프로모션 컴포넌트를 제공합니다. 컴포넌트의 콘텐츠는 Vue 슬롯으로, 입력값은 `v-model`로 연결하세요.

Nuxt 4.7.1, Vue 3.5.47, Vue Router 5.6.1 조합에서 프로덕션 SSR과 하이드레이션을 검증했습니다.

## pic-blog와 personal-memo에 설치하기

앱에 [GitHub Packages 인증](https://github.com/Junjak-Personal/design-system#github-packages-연결하기)을 설정하세요. 아래 명령으로 Vue 패키지를 설치하세요. 전체 스타일은 Vue 패키지에 포함되어 있습니다. 별도의 `design-system-styles` 패키지는 일부 화면에만 토큰·선택·시트 스타일을 적용할 때 사용합니다.

```sh
pnpm add --save-exact @junjak-personal/design-system-vue@0.9.0
```

## tarball로 로컬 설치하기

J-DS 루트에서 `pnpm pack:adapters`를 실행하세요. 컴포넌트를 사용할 앱에서는 Vue tarball을 설치하세요. 토큰·선택·시트 CSS만 사용할 때는 `design-system-styles` tarball을 선택하세요.

```sh
pnpm add /path/to/design-system/artifacts/adapters/junjak-personal-design-system-vue-0.9.0.tgz
```

## Nuxt에서 전체 컴포넌트 사용하기

`nuxt.config.ts`에서 전체 스타일을 한 번 불러오세요. 이 파일에는 토큰, Tailwind 기본 스타일·유틸리티, 폰트와 컴포넌트 스타일이 포함됩니다.

```ts
export default defineNuxtConfig({ css: ['@junjak-personal/design-system-vue/styles.css'] })
```

| 가져올 경로 | 제공 항목 | 앱에서 추가로 설치할 패키지 |
| --- | --- | --- |
| `@junjak-personal/design-system-vue` | 기본 UI, 폼, 태그, 피드백, 탐색, 표, 모션, 프로모션 | Vue 3 |
| `@junjak-personal/design-system-vue/maps` | Leaflet 경로 지도 `RouteMap` | `leaflet` |
| `@junjak-personal/design-system-vue/mapbox` | Mapbox GL 경로 지도 `MapboxRouteMap` | `mapbox-gl` |
| `@junjak-personal/design-system-vue/charts` | Apache ECharts `EChart`, 시음 노트 `TastingProfileChart` | `echarts` |
| `@junjak-personal/design-system-vue/nivoca` | 단어 카드, 퀴즈, OCR, 설정과 랜딩 패턴 | Vue 3 |

지도에 맞춰 `leaflet/dist/leaflet.css` 또는 `mapbox-gl/dist/mapbox-gl.css`를 앱에서 불러오세요. 두 지도 모두 `stops`, `route`, `v-model:selected-id`, `@select`를 받습니다. Mapbox에서는 공개 토큰과 스타일을 지정할 수 있습니다.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MapboxRouteMap, type RouteMapStop } from '@junjak-personal/design-system-vue/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'

const props = defineProps<{ stops: RouteMapStop[]; publicToken: string }>()
const selected = ref<string | null>(null)
</script>

<template>
  <MapboxRouteMap v-model:selected-id="selected" label="여행 경로"
    :stops="props.stops" :access-token="props.publicToken" />
</template>
```

### 기존 화면에서 부품 선택하기

아래 이름은 Vue 패키지 루트에서 가져옵니다. 앱이 가진 데이터와 이벤트를 부품에 넘기면 화면별로 교체할 수 있습니다.

| pic-blog 사용처 | 사용할 부품 | 앱에서 연결할 값과 동작 |
| --- | --- | --- |
| `PointGroupBoard`, 사진 선택 목록 | `PhotoTile`, `PhotoImage` | 원본·썸네일 URL, 순번, 대표·커버 표시. 삭제 버튼은 `#corner`, 드래그 핸들은 `#actions`에 넣습니다. |
| 공개 상세와 편집기의 `PhotoLightbox` | `PhotoLightbox` | `v-model:index`로 열기·이동·닫기를 연결합니다. 그룹 경계는 `@group-step`, 기존 Swiper 확대는 `#stage`에서 처리합니다. |
| `TripMap`, `PostsMap`, `BoardMap`, 클러스터·배정 미리보기 | `MapFrame` | 기존 지도 엔진을 `frame.canvas`에 붙입니다. `status`는 `loading`, `failed`, `ready` 중 하나입니다. `stops`에 좌표 목록을 주고 `@retry`에서 엔진을 다시 시작합니다. 범례는 기본 슬롯에 넣습니다. |
| 편집·업로드·그룹 재계산 | `BusyRegion`, `ProgressBar`, `FileField`, `Slider`, `ActionBar` | 저장 중에는 `BusyRegion`으로 잠글 컨트롤을 감싸고 `mode="blocking"`을 지정합니다. 파일·진행률·반경·저장 동작은 앱이 관리합니다. |
| 필터·통화·기간·더보기·뒤로 가기 | `ChoiceField`, `SelectField`, `DateRangePicker`, `DropdownMenu`, `Button`, `Tooltip` | 통화 포맷과 목적지, 단계별 뒤로 가기는 호출부가 결정합니다. 더보기 버튼의 모양은 `#trigger`로 지정할 수 있습니다. |
| 빈 목록·오류·업데이트 안내·확인창 | `FeedbackState`, `InlineNotice`, `Snackbar`, `AdaptiveDialog`, `AlertDialog` | 재시도·저장·업데이트 설치 콜백을 앱에 연결합니다. |

| personal-memo 사용처 | 사용할 부품 | 앱에서 연결할 값과 동작 |
| --- | --- | --- |
| `AppSidebar`, `MemoTree`, `MemoTreeRow` | `WorkspaceSidebar`, `TreeView`, `ContextMenu` | 폴더는 `children`을 갖는 노드로 변환합니다. 펼친 ID와 선택 ID, 모바일 패널 열림, 데스크톱 폭은 앱에서 보관합니다. 행 슬롯에 아이콘·체크박스·드래그 동작을 연결합니다. |
| 할 일 목록·중요도·검색 옵션 | `Checkbox`, `DropdownMenu`, `Popover` | 메뉴 항목에 `checked`를 지정하면 선택 상태가 표시됩니다. 할 일 완료와 중요도 저장은 기존 액션을 호출합니다. |
| 메모·폴더 검색, 태그, 공개 설정과 확인창 | `CommandPalette`, `Combobox`, `TagInput`, `FormField`, `AdaptiveDialog`, `AlertDialog` | 조회, 선택 후보, 공개 권한과 실제 삭제는 앱이 결정합니다. |
| `MemoDatePicker`, 목차, 동기화 상태 | `CalendarPanel`, `Popover`, `DocumentOutline`, `SaveStatus`, `BusyRegion` | 날짜 한 번 선택은 하루, 두 번째는 기간 끝으로 변환합니다. 읽는 중에도 조작을 허용하는 영역은 `BusyRegion`의 기본 모드를 사용합니다. |
| 편집기 도구·링크·파일·그림 | `Toolbar`, `Button`, `Tooltip`, `Separator`, `Popover`, `FileField`, `ProgressBar`, `AdaptiveDialog` | Tiptap selection과 명령, Excalidraw, 업로드·취소는 편집기가 담당합니다. 커서 위치에 뜨는 팝오버에는 `reference`와 `:manage-focus="false"`를 지정합니다. |
| 사이드바 카운트와 상태·시음 차트 블록 | `CountBadge`, `StatusDot`, `MatrixPicker` | 배지는 앱의 아이콘과 함께 배치합니다. 좌표는 블록에 저장한 축과 레벨을 그대로 넘깁니다. |

두 앱 모두 기존 폼·버튼·메뉴와 함께 쓸 수 있습니다. 전체 `styles.css`는 페이지의 기본 스타일도 설정합니다. 앱 전체 CSS에 추가할 때 기존 버튼·폼·본문의 색과 간격을 함께 확인하세요.

### 시음 노트 편집하기

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TastingProfileChart, type TastingScores, type TastingExtraAttribute, type TastingNotes } from '@junjak-personal/design-system-vue/charts'
const attributes = ref<TastingExtraAttribute[]>([])
const scores = ref<TastingScores>({ floral: 3, vanilla: 4, smoke: 0 })
const notes = ref<TastingNotes>({ floral: '재스민' })
</script>

<template>
  <TastingProfileChart label="위스키 시음 노트" beverage="whisky" editable
    v-model:scores="scores" v-model:notes="notes" v-model:attributes="attributes" />
</template>
```

`/charts`에서 `BeerHopProfile`과 `WhiskyTastingTimeline`을 단독으로 가져올 수 있습니다. 맥주는 홉 향(`scores.hopAroma`)과 체감 쓴맛(`scores.bitterness`)을 각각 0–5로 기록합니다. 값이 없으면 미기록입니다. 위스키는 `nose`, `palate`, `finish`에 노즈(향), 팔레트(입안에서 느끼는 맛과 질감), 피니시(삼킨 뒤의 여운)를 기록합니다. Vue에서는 맥주의 `v-model:scores`, 위스키의 `v-model`과 `editable`을 연결하세요. 통합 차트에서는 `v-model:whisky-stage-notes`를 사용합니다.

니혼슈는 「맛과 질감」에 5×5 표를 표시합니다. `sakePoint`의 `x`는 1(달콤함)에서 5(드라이함)까지, `y`는 1(가벼움)에서 5(진함)까지입니다. 새 좌표에는 `axes: 'dryness-body'`가 포함됩니다. 기존의 향 기준 좌표는 새 표에서 미기록으로 표시합니다. 위치를 편집하고 복원하려면 `v-model:sake-point`를 연결하고 좌표를 시음 기록에 함께 저장하세요.

편집 중 제거한 항목은 같은 그룹에 같은 이름을 추가해 복원할 수 있습니다. 항목의 표시 여부와 추가한 향과 맛·질감 항목은 `attributes`에 담깁니다. 시음 기록을 저장할 때 `scores`, `notes`와 함께 보관하세요. `editable`을 생략하면 읽기 전용입니다. `beverage`는 `beer`, `whisky`, `sake`를 지원합니다.

## 기존 앱의 특정 영역에만 스타일 적용하기

`@junjak-personal/design-system-styles`를 설치한 뒤 다음 CSS 중 필요한 파일을 선택하세요. 이 구성은 기존 가계부의 선택 컨트롤과 시트에 사용할 수 있습니다.

```ts
export default defineNuxtConfig({
  css: [
    '@junjak-personal/design-system-styles/tokens.css',
    '@junjak-personal/design-system-styles/choice.css',
    '@junjak-personal/design-system-styles/sheet.css',
  ],
})
```

`data-jds-theme`이 있는 요소 아래에서 토큰이 적용됩니다. 값이 없는 속성은 앱의 색상 모드를 따릅니다. `light`, `dark`, `system`을 지정할 수도 있습니다. 기본 CSS에는 전역 리셋, 폰트, Tailwind가 없습니다. 앱의 테마에 맞추려면 같은 요소에서 `--card`, `--foreground`, `--accent-foreground`, `--ds-field-border` 등을 재정의하세요.

## 카테고리 선택과 목록 필터

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ChoiceGroup, FilterChip } from '@junjak-personal/design-system-vue'
import { Icon } from '@iconify/vue'
import food from '@iconify-icons/material-symbols/restaurant'
import transit from '@iconify-icons/material-symbols/train-outline'

const categories = [
  { value: 'food', label: '식비', icon: food },
  { value: 'transit', label: '교통', icon: transit },
]
const category = ref<string | null>(null)
const mealsOnly = ref(false)
</script>

<template>
  <section data-jds-theme>
    <ChoiceGroup v-model="category" name="expense" label="소비 카테고리" :options="categories" required>
      <template #icon="{ option }"><Icon :icon="option.icon" /></template>
    </ChoiceGroup>
    <FilterChip v-model="mealsOnly" label="식비만 보기">
      <template #icon><Icon :icon="food" /></template>
    </FilterChip>
  </section>
</template>
```

아이콘은 앱에서 슬롯으로 전달합니다. 위 예제를 쓰려면 앱에 `@iconify/vue`와 `@iconify-icons/material-symbols`를 설치하세요. 입력과 지출 목록에서 같은 카테고리와 아이콘을 재사용하세요.

| 동작 | Vue | React |
| --- | --- | --- |
| 그룹에서 하나 선택 | `ChoiceGroup`의 `v-model`, `options`, `#icon` | `SegmentedControl`의 `value`, `onValueChange`, 옵션의 `icon` |
| 필터 켜기·끄기 | `FilterChip`의 boolean `v-model`, `#icon` | `FilterChip`의 `selected`, `onSelectedChange`, `icon` |
| 시트 열기·닫기 | `AdaptiveDialog`의 `v-model:open` | `AdaptiveDialog`의 `open`, `onOpenChange` |

단일 선택의 초기값과 초기화 값은 `null`입니다. 옵션의 `value`에는 저장할 식별자를, `label`에는 접근 가능한 이름을 넣으세요. 두 패키지에서 공통 타입 `ChoiceOption`을 가져올 수 있습니다. 사용자가 다른 항목을 선택하면 새 식별자를 한 번 전달합니다. 같은 항목을 다시 선택하거나 부모가 값을 바꾸면 변경 이벤트가 발생하지 않습니다.

기존 Reka 컨트롤에 스타일만 입히려면 테마 안에 `jds-choices`를 두고, 각 radio나 toggle의 루트에 `jds-choice`를 붙이세요. `aria-checked`, `aria-pressed`, Reka의 `data-state="checked|on"`이 선택 모양을 결정합니다. 단일 선택은 radio, 독립 필터는 toggle입니다. 레이블과 키보드 처리는 원래 컨트롤이 맡습니다.

## 날짜·시간을 확정하는 시트

`DateTimeSheet`의 기본 `v-model`은 현지 날짜와 시간 문자열(`YYYY-MM-DDTHH:mm`)입니다. 값을 비워 시작하려면 빈 문자열을 전달하세요. 열림 상태는 별도 boolean인 `v-model:open`으로 관리합니다. 아래 예제에서 `spentAt`과 `editing`은 각각 문자열과 boolean ref입니다.

```vue
<DateTimeSheet v-model="spentAt" v-model:open="editing" title="소비 일시"
  date-label="날짜" time-label="시간" close-label="닫기" cancel-label="취소" apply-label="적용">
  <template #trigger><button type="button" data-testid="ledger-datetime-open">소비 일시 변경</button></template>
</DateTimeSheet>
```

React에서는 같은 이름의 `DateTimeSheet`에 `value`, `onValueChange`, `open`, `onOpenChange`를 전달하고, 여는 버튼의 `onClick`에서 `open`을 켜세요. 시트를 열 때마다 현재 확정값으로 편집을 시작합니다. 「적용」은 값이 그대로여도 날짜와 시간을 한 번에 전달합니다. 취소·닫기·Escape는 원래 값을 유지하고 트리거로 포커스를 돌립니다. 기본 편집기는 브라우저의 날짜·시간 입력을 사용합니다. 기존 달력이나 월 선택기를 유지하려면 `AdaptiveDialog`의 기본 슬롯에 넣고 푸터 버튼은 `#footer`에 전달하세요. Vue에서는 두 시트 모두 `#trigger`에는 포커스를 받을 수 있는 버튼 하나를 전달하세요.

기본 포털은 body에 열리며 콘텐츠에 자체 테마 경계를 둡니다. 가계부에서 재정의한 변수까지 상속하려면 `data-jds-theme` 경계 안에 포털용 요소를 두고 `portal-to="#ledger-overlays"`를 지정하세요. SSR 초기값은 서버와 클라이언트에 같은 값으로 전달하세요.

### 날짜와 시간대

| 기록하려는 값 | 전달하는 형식 | 예시 |
| --- | --- | --- |
| 달력 날짜 | `DatePicker`에 `YYYY-MM-DD` 문자열을 전달합니다. | `2025-07-19` |
| 현지 날짜와 시간 | `DateTimeSheet`에 시간대가 없는 분 단위 값을 전달합니다. | `2025-07-19T00:05` |
| 특정 시각 | 오프셋이나 `Z`가 있는 시각을 읽고, 표시할 IANA 시간대를 지정합니다. | `instantToLocalDateTime(new Date('2025-07-18T15:05:00Z'), 'Asia/Seoul')` → `2025-07-19T00:05` |

`instantToLocalDateTime`은 React·Vue 양쪽 패키지에서 가져올 수 있습니다. SSR과 브라우저에 같은 시각과 표시 시간대를 전달하세요. 시트에서 편집한 값을 특정 시각으로 저장하는 앱은 입력에 사용한 시간대와 일광 절약 시간의 중복·누락 시각 처리 기준을 적용해야 합니다.
