import { afterEach, beforeAll, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import preview from '../../../.storybook/preview'
import * as stories from './date-range-picker.stories'

const annotations = setProjectAnnotations([preview])
const { RangeSelection, SplitSelection } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('the range calendar cancels an unfinished draft and orders both endpoints on commit', () => RangeSelection.run())
test('split calendars clear an invalid end date and enforce date constraints before commit', () => SplitSelection.run())
