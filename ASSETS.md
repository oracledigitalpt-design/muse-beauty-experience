# Acervo visual MUSE.

Todas as fotografias são composições editoriais originais do OpenAI ImageGen. São ilustrações de propostas de estilo e não resultados garantidos.

| Original | Exportações WebP | Utilização |
| --- | --- | --- |
| soft.png | soft | Abertura e Soft Glam |
| makeup.png | natural, evening, bridal | Retratos de estilos Natural Glow, Evening Look e Bridal |
| nails.png | almond, square, oval | Três formatos, quatro superfícies visíveis por mão |
| pedicure.png | pedicure | Referência fotográfica da pedicure |
| hair.png | hair-waves, hair-balayage, hair-curls, hair-bob | Referências de textura e penteado |
| lash.png | lash-natural, lash-cat, lash-volume, lash-lift | Comparação macro com enquadramento fixo |
| brows.png | brow, brow-lamination, brow-tint, brow-henna | Macro de sobrancelhas com geometria constante em quatro acabamentos |
| ritual.png | face, body, ritual | Montras editoriais de rosto e corpo |

`originals/` guarda as matrizes. `./optimize.sh` gera os ficheiros web. `dist/studios/masks.js` contém caminhos Bézier em referenciais de inspeção 384×256, 362×362 e 256×512. As máscaras são geradas em runtime com alpha, com feather próprio para lábios, pálpebras, blush e unhas. O recorte visual da página não afeta a posição dos caminhos.

O Canvas copia a fotografia de origem e só trabalha píxeis abrangidos pelas máscaras. Os ajustes partem da luminância local para preservar textura e brilhos. As linhas de ponta dourada são limitadas à superfície de cada unha. A mesma fotografia permanece montada durante os ajustes de pigmentação. Os formatos de unha usam fotografias dedicadas e as propostas de cabelo/pestanas usam variantes fotográficas.
