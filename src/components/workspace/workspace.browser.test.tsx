import { useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { test, expect, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { ContextMenu, TreeView, WorkspaceSidebar } from './index'

function mount(component: ReactNode) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  flushSync(() => root.render(component))
  return {canvas: within(host), cleanup: () => { root.unmount(); host.remove() }}
}

test('folder expansion, keyboard navigation and nested actions retain independent state', async () => {
  const select = vi.fn()
  const action = vi.fn()
  function Fixture() {
    const [expanded, setExpanded] = useState<string[]>([])
    return <TreeView label="Documents" items={[{id:'folder', label:'Folder', children:[{id:'memo',label:'Memo'}]}]}
      expanded={expanded} onExpandedChange={setExpanded} onSelect={select}
      renderActions={({node}) => <button onClick={action}>{node.label} actions</button>} />
  }
  const {canvas, cleanup} = mount(<Fixture />)
  try {
    canvas.getByRole('treeitem', {name:'Folder'}).focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{Enter}')
    expect(document.activeElement).toBe(canvas.getByRole('treeitem', {name:'Memo'}))
    expect(select.mock.calls).toEqual([['memo']])
    await userEvent.click(canvas.getByRole('button', {name:'Memo actions'}))
    expect(action).toHaveBeenCalledOnce()
    expect(select).toHaveBeenCalledOnce()
    canvas.getByRole('treeitem', {name:'Memo'}).focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(canvas.queryByRole('treeitem', {name:'Memo'})).toBeNull()
  } finally { cleanup() }
})

test('context click and the visible menu button share nested commands and restore focus', async () => {
  const pick = vi.fn()
  const {canvas, cleanup} = mount(<ContextMenu label="Memo actions" backLabel="Back"
    items={[{id:'add',label:'Create',children:[{id:'note',label:'Note',onSelect:pick}]},
      {id:'trash',label:'Trash',destructive:true,disabled:true,startGroup:true,onSelect:pick}]}>
    <span>Memo</span>
  </ContextMenu>)
  try {
    await userEvent.click(canvas.getByRole('button',{name:'Memo actions'}))
    await waitFor(() => expect(document.activeElement).toBe(canvas.getByRole('menuitem',{name:'Create'})))
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(canvas.getByRole('menuitem',{name:'Note'})).toBeTruthy())
    await userEvent.click(canvas.getByRole('menuitem',{name:'Note'}))
    await waitFor(() => expect(canvas.queryByRole('menu')).toBeNull())
    expect(pick).toHaveBeenCalledOnce()
    canvas.getByText('Memo').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:50,clientY:50}))
    await waitFor(() => expect(canvas.getByRole('menuitem',{name:'Create'})).toBeTruthy())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.activeElement).toBe(canvas.getByRole('button',{name:'Memo actions'})))
  } finally { cleanup() }
})

test('desktop sidebar clamps keyboard resizing and hides collapsed content', async () => {
  const media = vi.spyOn(window,'matchMedia').mockImplementation(() => Object.assign(new EventTarget(), {
    matches:false, media:'', onchange:null, addListener() {}, removeListener() {}
  }))
  function Fixture() {
    const [width, setWidth] = useState(260)
    const [collapsed, setCollapsed] = useState(false)
    return <><button onClick={() => setCollapsed(!collapsed)}>Toggle</button>
      <WorkspaceSidebar label="Notes" closeLabel="Close" resizeLabel="Resize" open={false} collapsed={collapsed}
        width={width} onWidthChange={setWidth} minWidth={200} maxWidth={300} onOpenChange={() => {}}>Content</WorkspaceSidebar></>
  }
  const {canvas, cleanup} = mount(<Fixture />)
  try {
    const splitter = canvas.getByTestId('sidebar-panel-resize')
    splitter.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}))
    await waitFor(() => expect(splitter.getAttribute('aria-valuenow')).toBe('300'))
    splitter.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
    expect(splitter.getAttribute('aria-valuenow')).toBe('300')
    await userEvent.click(canvas.getByRole('button',{name:'Toggle'}))
    expect(canvas.getByText('Content').closest('aside')?.hidden).toBe(true)
  } finally { cleanup(); media.mockRestore() }
})
