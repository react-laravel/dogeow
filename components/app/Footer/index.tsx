'use client'

import BuiltBy from './BuiltBy'
import PoweredBy from './PoweredBy'
import ICP from './ICP'
import FooterLinks from './FooterLinks'

export default function Footer() {
  return (
    <footer className="mt-auto px-[var(--page-gutter)] pt-12 pb-8">
      <div className="app-surface mx-auto flex w-full max-w-3xl flex-col items-center gap-3 px-5 py-6 text-center">
        <FooterLinks />
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <BuiltBy />
          <PoweredBy />
        </div>
        <ICP />
      </div>
    </footer>
  )
}
