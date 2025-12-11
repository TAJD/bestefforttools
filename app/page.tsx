import { JsonLdSchema } from '@/components/JsonLdSchema'
import { HomePageContent } from '@/components/HomePageContent'
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.home

export default function Home() {
  return (
    <>
      <HomePageContent />
      <JsonLdSchema />
    </>
  )
}
