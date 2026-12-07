import { createElement } from 'react'
import { renderToString as renderReact } from 'react-dom/server'
import { createSSRApp } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { ReactFixture } from './ReactFixture'
import VueFixture from './VueFixture.vue'

export function render(path: string) {
  return path === '/react' ? renderReact(createElement(ReactFixture)) : renderVue(createSSRApp(VueFixture))
}
