import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'
import { version } from '../package.json'

const mode = window.matchMedia('(prefers-color-scheme: dark)')
function configure() {
  addons.setConfig({
    layoutCustomisations: {
      showPanel: (state, fallback) => state.storyId === 'start-overview--default' || state.storyId === 'guidelines-theme-and-installation--default' ? false : fallback,
    },
    theme: create({
      base: mode.matches ? 'dark' : 'light',
      brandTitle: `Junjak Design System · v${version}`,
      brandUrl: './?path=/story/start-overview--default',
      brandTarget: '_self',
      colorSecondary: mode.matches ? '#8ba4bd' : '#3d5a80',
    }),
  })
}
configure()
mode.addEventListener('change', configure)
