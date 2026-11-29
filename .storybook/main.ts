import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  features: { componentsManifest: false },
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  storySorts: [{ method: 'alphabetical', order: ['시작하기', ['지금 버전'], 'Guidelines', 'UI', 'Examples', ['Landing', 'App', 'Desktop'], 'Foundation', 'Internal'] }],
  addons: ['@storybook/addon-docs'],
  typescript: { reactDocgen: false },
  tags: { verification: { defaultFilterSelection: 'exclude', excludeFromDocsStories: true } },
}
export default config
