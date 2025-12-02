import './globals.css'
export const metadata = {
  title: 'Redinplan',
  description: 'Controle sua situação financeira — Redinplan'
}
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
      </body>
    </html>
  )
}
