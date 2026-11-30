export const metadata = {
  title: 'Direto com o Dono Sumaré',
  description:
    'Imóveis e veículos negociados direto com o proprietário em Sumaré, Região e São Paulo.',
};

const ESTILO_FUNDO_ORQUIDEAS = {
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  margin: 0,
  padding: 0,
  minHeight: '100vh',
  width: '100%',
  color: '#111827',
  backgroundColor: '#f7f8fa',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='560' viewBox='0 0 560 560'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M65 555 C90 410, 150 295, 215 175' stroke='%23c4b5fd' stroke-opacity='0.26' stroke-width='2'/%3E%3Cpath d='M130 355 C76 332, 70 272, 118 252 C150 276, 148 320, 130 355 Z' fill='%23f5d0fe' fill-opacity='0.24' stroke='%23d8b4fe' stroke-opacity='0.35' stroke-width='1.5'/%3E%3Cpath d='M155 305 C188 255, 245 258, 256 305 C228 335, 182 328, 155 305 Z' fill='%23e9d5ff' fill-opacity='0.22' stroke='%23c084fc' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M195 220 C158 175, 178 122, 226 128 C252 162, 232 204, 195 220 Z' fill='%23fce7f3' fill-opacity='0.28' stroke='%23f472b6' stroke-opacity='0.32' stroke-width='1.5'/%3E%3Cpath d='M215 175 C262 140, 316 165, 304 214 C270 236, 232 214, 215 175 Z' fill='%23f5d0fe' fill-opacity='0.22' stroke='%23e879f9' stroke-opacity='0.3' stroke-width='1.5'/%3E%3Cpath d='M465 555 C440 420, 400 335, 355 250' stroke='%23c4b5fd' stroke-opacity='0.24' stroke-width='2'/%3E%3Cpath d='M410 365 C462 345, 480 290, 438 265 C402 282, 394 328, 410 365 Z' fill='%23ddd6fe' fill-opacity='0.2' stroke='%23c084fc' stroke-opacity='0.28' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body style={ESTILO_FUNDO_ORQUIDEAS}>{children}</body>
    </html>
  );
}
