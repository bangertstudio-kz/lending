import { Html, Head, Main, NextScript } from 'next/document';

// data-scroll-behavior: в globals.css у html стоит scroll-behavior: smooth — с этим атрибутом Next.js
// отключает его на время смены маршрута, и новая страница открывается сверху без плавной прокрутки.
// lang Next.js проставляет сам из текущей локали.
// THEME_SCRIPT ставит data-theme до первой отрисовки, без вспышки: выбор из меню (localStorage.theme) или тема системы.
// Выбор «как в системе» следит за её сменой. window.__applyTheme зовёт переключатель в меню.
const THEME_SCRIPT = `(function(){try{var m=matchMedia('(prefers-color-scheme: light)');function a(){var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:m.matches?'light':'dark'}a();m.addEventListener('change',a);window.__applyTheme=a}catch(e){}})()`;

export default function Document() {
  return (
    <Html data-scroll-behavior="smooth" suppressHydrationWarning>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
