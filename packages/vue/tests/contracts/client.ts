import { createElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { createSSRApp } from 'vue'
import { ReactFixture } from './ReactFixture'
import VueFixture from './VueFixture.vue'

if (location.pathname === '/react') {
  hydrateRoot(document.getElementById('app')!, createElement(ReactFixture), {
    onRecoverableError: error => { throw error },
  })
} else {
  createSSRApp(VueFixture).mount('#app')
}
