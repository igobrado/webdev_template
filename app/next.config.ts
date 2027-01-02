import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Samo `make dev`: stranicu otvaraju i uređaji na kućnoj mreži (http://<ime-maca>.local:3000 ili IP). Bez ovoga Next
  // blokira svoje skripte tuđim adresama, pa se stranica prikaže, ali izbornik, lightbox i animacije ne rade.
  allowedDevOrigins: ['*.local', '192.168.*.*'],
  experimental: { globalNotFound: true },
  // prvi ekran admina je sama stranica
  redirects: async () => [{ source: '/admin', destination: '/admin/uredi', permanent: false }],
  // Slike poslužuje Payload u vlastitim veličinama, pa Next optimizer nije potreban.
  images: { unoptimized: true },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
