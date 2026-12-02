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
  overflowX: 'hidden',
  color: '#111827',
  backgroundColor: '#f7f8fa',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='520' viewBox='0 0 520 520'%3E%3Cg fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M85 515 C115 390, 165 280, 220 175' stroke='%23c4b5fd' stroke-opacity='0.28' stroke-width='2.2'/%3E%3Cpath d='M120 340 C75 320, 75 268, 122 256 C148 278, 144 316, 120 340 Z' fill='%23fce7f3' fill-opacity='0.34' stroke='%23f472b6' stroke-opacity='0.34' stroke-width='1.5'/%3E%3Cpath d='M162 285 C130 245, 162 195, 208 212 C226 245, 198 278, 162 285 Z' fill='%23f5d0fe' fill-opacity='0.32' stroke='%23d8b4fe' stroke-opacity='0.38' stroke-width='1.5'/%3E%3Cpath d='M215 175 C180 128, 228 95, 265 130 C272 165, 245 184, 215 175 Z' fill='%23fce7f3' fill-opacity='0.36' stroke='%23f472b6' stroke-opacity='0.36' stroke-width='1.6'/%3E%3Cpath d='M222 172 C268 135, 315 162, 298 206 C268 222, 236 202, 222 172 Z' fill='%23e9d5ff' fill-opacity='0.28' stroke='%23c084fc' stroke-opacity='0.34' stroke-width='1.5'/%3E%3Ccircle cx='224' cy='174' r='9' fill='%23fbcfe8' fill-opacity='0.55' stroke='%23ec4899' stroke-opacity='0.35' stroke-width='1.2'/%3E%3Cpath d='M430 515 C405 405, 370 325, 330 245' stroke='%2386efac' stroke-opacity='0.26' stroke-width='2'/%3E%3Cpath d='M382 345 C428 328, 442 280, 404 260 C372 276, 366 315, 382 345 Z' fill='%23dcfce7' fill-opacity='0.3' stroke='%234ade80' stroke-opacity='0.32' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E\")",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body style={ESTILO_FUNDO_ORQUIDEAS}>{children}</body>
    </html>
  );
}
