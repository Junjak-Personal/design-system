import { createSSRApp } from 'vue'
import { loadFixture } from './fixtures'

createSSRApp(await loadFixture(location.pathname)).mount('#app')
