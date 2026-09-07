# Fontes Locais — DOM Gastronomia

Para carregar a fonte **Korosu** de forma 100% local e offline:

1. Coloque os arquivos de fonte nesta pasta:
   - `public/fonts/korosu.woff2` (recomendado para web)
   - ou `public/fonts/korosu.ttf` / `public/fonts/korosu.otf`

2. O arquivo CSS `src/index.css` já possui a regra `@font-face` configurada:
   ```css
   @font-face {
     font-family: 'Korosu';
     src: url('/fonts/korosu.woff2') format('woff2'),
          url('/fonts/korosu.ttf') format('truetype'),
          local('Korosu');
     font-weight: 400 900;
     font-style: normal;
     font-display: swap;
   }
   ```

3. Caso os arquivos da fonte ainda não tenham sido inseridos, o sistema utiliza automaticamente a pilha tipográfica de fallback de alto padrão (`Cinzel Decorative`, `Cinzel`, `Shippori Mincho`, `serif`), mantendo o visual refinado e sem quebras de layout.
