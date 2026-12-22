import '../../src/styles.css'
import { createSSRApp } from 'vue'
import Fixture from './Fixture.vue'

createSSRApp(Fixture).mount('#app')
