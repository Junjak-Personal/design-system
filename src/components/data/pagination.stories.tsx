import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from './pagination'

function Pager({ total }: { total: number }) {
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  return <div className="mx-auto max-w-2xl px-4"><Pagination total={total} page={page} pageSize={size} pageSizes={[10, 20, 50]}
    onChange={(next, nextSize) => { setPage(next); setSize(nextSize) }} /></div>
}
const meta = { title: 'UI/Data/Pagination', component: Pager, args: { total: 124 }, argTypes: { total: { control: { type: 'number', min: 0 } } } } satisfies Meta<typeof Pager>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Empty: Story = { args: { total: 0 } }
