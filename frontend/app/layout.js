export const metadata = {
  title: 'OnePage Store',
  description: 'A simple one-page store with Django and Next.js',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
