# Junjak Design System

NiVoca의 폼, 앱 탐색, 프로모션 페이지에서 출발한 React 디자인 시스템입니다. 같은 부품을 제품별 색상과 콘텐츠로 조립할 수 있습니다. [Storybook](https://design-system.jun-devlog.win/) · [다른 브랜드로 만든 Fieldnote](https://design-system.jun-devlog.win/?path=/story/examples-fieldnote-brand-theme--default)

## 다른 앱에 설치하기

React 19 프로젝트에 버전이 고정된 패키지를 설치합니다.

```sh
pnpm add https://design-system.jun-devlog.win/packages/design-system-0.3.0.tgz
```

앱의 진입점에서 스타일을 한 번 불러옵니다. 배포 CSS에는 Tailwind 유틸리티와 Pretendard JP가 포함됩니다. 한국어, 영어, 일본어를 지원하며 일본어 로케일 코드는 `ja`입니다.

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

`appearance`에는 `light`, `dark`, `system`을 사용할 수 있습니다. `primary`와 `onPrimary`는 주요 버튼의 배경과 글자색입니다. `accent`는 밝은 배경과 어두운 배경에서 각각 읽을 수 있는 강조색입니다. 공용 폼, 메뉴, 프로모션 섹션의 문구는 소비 앱에서 전달합니다.

| 용도 | 주요 컴포넌트 |
| --- | --- |
| 폼·검색 | `TextField`, `TextareaField`, `SelectField`, `TimeField`, `SwitchRow`, `SegmentedControl`, `SearchField`, `DatePicker`, `DateRangePicker`, `CheckboxList`, `NumberInput` |
| 페이지 레이아웃 | `Header`, `Footer`, `PageLayout` |
| 앱 화면 | `AppShell`, `AppHeader`, `ActionBar`, `AdaptiveDialog`, `FeedbackState` |
| 프로모션 | `PromotionHeader`, `PromotionHero`, `PromotionFeature`, `PromotionCta`, `PromotionFooter`, `PromotionDownloadLink`, `DeviceFrame` |
| 데이터 | `DataTable`, `Pagination`, `DescriptionList`, `StatCard` |
| 기본 부품 | `Button`, `Input`, `Badge`, `Card`와 카드 슬롯 |
| NiVoca 제품 패턴 | `@junjak-personal/design-system/nivoca`의 `NivocaPromotionPage`, `WordCard`, `DailyQuiz`, `OcrTextEditor`, `OcrWordList`, `OcrResultOverlay` |

앱 셸은 컨테이너 폭이 640px 미만일 때 하단 메뉴, 640px부터 아이콘 레일, 900px부터 사이드바를 표시합니다. Storybook의 언어·테마 도구로 각 예제를 확인할 수 있습니다.

## 로컬 실행과 빌드

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build:site
```

개발 Storybook은 6012 포트에서 실행됩니다. `pnpm test`는 Vite+에 포함된 Vitest 5.1.1로 단위 테스트와 브라우저 테스트를 실행합니다. 브라우저 프로젝트는 내장 Preview 프로바이더를 사용하며, 화면을 열 수 있는 환경에서 실행합니다. `pnpm test:unit`은 브라우저 없이 실행할 수 있습니다.

`build:site`는 TypeScript 검사, Vite+ 라이브러리 빌드, 정적 Storybook 빌드를 실행하고 설치용 파일을 `storybook-static/packages/`에 만듭니다. Storybook의 `verification` 태그에는 검색 확정, 폼 저장·복구, 탐색과 포커스의 상호작용 검증이 있습니다.

정적 서버 설정은 `deploy/`에 있습니다. `www/current`에 카탈로그를, `www/packages/`에 버전별 패키지를 두고 `docker compose up -d`로 실행합니다. 기본 수신 주소는 `127.0.0.1:7777`입니다.

## 원본

NiVoca 랜딩의 `Hero.astro`, `Feature.astro`, `DeviceFrame.astro`, `CtaBand.astro`와 공개 앱 이미지를 기준으로 랜딩 패턴을 만들었습니다. 앱은 Flutter의 `lib/theme`, `lib/ui/core/widgets`, `lib/ui/quiz`, `lib/ui/game_ocr`를 참고했습니다. Storybook 예제는 메모리의 샘플 데이터로 동작합니다.

폰트, Material Symbols, shadcn/ui의 라이선스는 [licenses](./licenses)에 있습니다.
