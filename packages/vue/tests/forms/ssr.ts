import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Fixture from './Fixture.vue'
export function render() { return renderToString(createSSRApp(Fixture)) }
