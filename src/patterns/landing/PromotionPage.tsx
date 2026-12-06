import { useId } from 'react'
import { Button } from '../../components/ui/button'
import { DeviceFrame, PromotionCta, PromotionFeature, PromotionFooter, PromotionHeader } from '../../components/promotion'
import type { Locale } from '../../locale'
import { LandingHero, StoreLinks } from './LandingHero'
import logo from './assets/nivoca-logo.webp?no-inline'
import dictionary from './assets/dictionary.webp?no-inline'
import quiz from './assets/quiz.webp?no-inline'

import { site, copy } from './promotion-copy'

export function NivocaPromotionPage({ locale }: { locale: Locale }) {
  const id = useId()
  const text = copy[locale]
  const productLinks = [
    { label: text.intro, href: '#' + id + '-features' },
    { label: text.download, href: '#' + id + '-download' },
    { label: text.desktop, href: site + '/desktop', target: '_blank' },
  ]
  const footerGroups = [
    { heading: 'NiVoca', links: productLinks },
    { heading: text.guides, links: [
      { label: text.ai, href: site + '/guide/ai/', target: '_blank' },
      { label: text.extension, href: site + '/guide/extension/', target: '_blank' },
    ] },
    { heading: text.support, links: [
      { label: text.contact, href: site + '/contact', target: '_blank' },
      { label: text.privacy, href: site + '/privacy_policy/', target: '_blank' },
    ] },
  ]
  const brand = <img src={logo} alt="NiVoca" width={240} height={59} />
  return (
    <div className="ds-theme" data-appearance="dark" lang={locale} id={id + '-top'}>
      <PromotionHeader brand={brand} brandHref={'#' + id + '-top'} navLabel={text.navigation} links={productLinks}
        action={<Button asChild><a href={site + '/contact'} target="_blank" rel="noopener noreferrer" data-testid="promotion-contact-open">{text.contact}</a></Button>} />
      <main>
        <LandingHero locale={locale} />
        {(['dictionary', 'quiz'] as const).map((key) => {
          const [label, heading, before, emphasis, after, alt] = text[key]
          return <PromotionFeature reveal key={key} id={id + (key === 'dictionary' ? '-features' : '-quiz')}
            label={label} heading={heading} description={<>{before}<strong>{emphasis}</strong>{after}</>}
            mediaPosition={key === 'dictionary' ? 'end' : 'start'}
            media={<DeviceFrame><img src={key === 'dictionary' ? dictionary : quiz} alt={alt}
              width={640} height={key === 'dictionary' ? 1391 : 1388} loading="lazy" decoding="async" /></DeviceFrame>} />
        })}
        <PromotionCta id={id + '-download'} heading={text.cta} description={text.lead} actions={<StoreLinks locale={locale} placement="download" />} />
      </main>
      <PromotionFooter brand={brand} description={text.tagline} navLabel={text.footer} groups={footerGroups} legal="© 2026 NiVoca. All rights reserved." />
    </div>
  )
}
