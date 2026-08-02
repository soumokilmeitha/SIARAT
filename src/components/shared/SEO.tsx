import { Helmet } from 'react-helmet-async'

interface SEOProps {
  title: string
  description?: string
}

const SITE_NAME = 'SIARAT'

export function SEO({ title, description }: SEOProps) {
  const fullTitle = `${title} | ${SITE_NAME}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
    </Helmet>
  )
}
