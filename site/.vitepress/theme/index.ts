import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import HeroMockup from './components/HeroMockup.vue'
import ProcessFlow from './components/ProcessFlow.vue'
import ProductShowcase from './components/ProductShowcase.vue'
import PainPoints from './components/PainPoints.vue'
import BottomCta from './components/BottomCta.vue'
import ShowcaseFigure from './components/ShowcaseFigure.vue'
import SiteFooter from './components/SiteFooter.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-image': () => h(HeroMockup),
      'layout-bottom': () => h(SiteFooter),
    })
  },
  enhanceApp({ app }) {
    app.component('ProcessFlow', ProcessFlow)
    app.component('ProductShowcase', ProductShowcase)
    app.component('PainPoints', PainPoints)
    app.component('BottomCta', BottomCta)
    app.component('ShowcaseFigure', ShowcaseFigure)
  },
} satisfies Theme
