# MUSE. — Handoff

## Objetivo e aceitação

Experiência LIVEON Beauty independente, com sete módulos configuráveis, fotografia própria, personalização visual, Beauty Bag e confirmação demonstrativa via LIVEON Receipt. Prioridade iPhone, com composição editorial desktop.

## Repositório e continuidade

`oracledigitalpt-design/muse-beauty-experience`, ramo de fonte `main`, publicação pela árvore `main:dist` no ramo `gh-pages`. O historial remoto em `main` identifica o checkpoint. GUZZ `3dc9008` é referência de leitura. As restantes experiências também são referências de leitura.

## Ficheiros e comandos

- `dist/` site estático. `dist/studios/` extensões por segmento. `dist/liveon/` módulos herdados e adaptados.
- `originals/` originais do ImageGen. `dist/assets/` fotografias WebP. As máscaras e o mapa de recursos serão versionados junto ao site.
- Pré-visualização local com `python3 -m http.server 8779 --directory dist`. Sem dependências de runtime e sem variáveis de ambiente obrigatórias.
- Antes de publicar, testar no navegador com Viewport desktop e perfis iPhone e Android. Guardar capturas.
- Autorizar GitHub CLI separadamente em cada ambiente descartável. Sem segredos no repositório.

## Estado

Concluído: diretório isolado e leitura do acervo LIVEON, incluindo factory/CONTINUITY.md.

Próximo passo: guardar este checkpoint no GitHub e produzir o conjunto fotográfico base. Implementar os módulos, preservar máscaras e originais, executar testes e só depois publicar. A demonstração trabalha com serviços, preços e durações ilustrativos. Não há integração comercial.

Publicado: pendente.

## Checkpoint 2 — base modular

Configuração, interface responsiva, módulos Makeup/Nail/editoriais, Beauty Bag e cópias isoladas de rack, SoundMotion e Receipt guardados. A base ainda não é navegável como aplicação. O próximo passo exato é ligar `dist/app.js` à configuração e integrar os WebP e máscaras. Em seguida validar e publicar.

## Checkpoint 3 — experiência e acervo

A interface unificada, os sete estúdios, a lógica do Beauty Bag e o talão estão integrados. Os originais, exportações, máscara e técnica de composição estão em `originals/`, `dist/assets/`, `dist/studios/masks.js` e `ASSETS.md`. Próxima tarefa: abrir site em navegador, verificar a precisão visual das alterações, afinar a composição e publicar após os testes.

## Checkpoint 4 — refinamento e testes

A primeira passagem da suite em desktop, perfil iPhone/WebKit e Android/Chromium passou em arraste, teclado, alterações de pigmento, comparação de cabelo/pestanas, sete categorias, carrinho, duração, preço, persistência e simulação do talão. Capturas revelaram enquadramento demasiado baixo nas unhas e uma sobreposição transitória na primeira renderização iPhone. A revisão posiciona o macro mais acima, desenha o expositor no primeiro frame e mantém uma pré-visualização móvel junto aos controlos.

Comandos: `./optimize.sh`, `python3 -m http.server 8779 --directory dist`, `node qa/verify.cjs http://127.0.0.1:8779/` (Playwright instalado e motores disponíveis). O Browser real pode usar os argumentos de ambiente `MUSE_CHROMIUM` e `MUSE_PROXY` quando necessários. Próximo passo exato: testar esta revisão, publicar `main:dist` e validar no endereço público.

Limitações conhecidas: sem pagamentos, disponibilidade, marcações ou mensagens reais. Pedicure usa referência fotográfica dedicada. Os comprimentos das unhas não têm variantes próprias. Cabelo e pestanas usam fotografias, não transformação em tempo real. Brow, Face e Body incluem fotografias editoriais representativas dos serviços, sem alegações de resultados.

## Checkpoint 5 — publicação

A revisão final é a árvore `main:dist`. O carregamento usa o primeiro estúdio ativo e só procura fotografias e extensões de categorias abertas. A configuração requer pelo menos um módulo ativo. Para retomar, consulta `git log -1 main`, confirma que o commit de publicação em `gh-pages` tem a mesma árvore de `main:dist` e verifica o GitHub Pages.

Publicação prevista neste checkpoint: https://oracledigitalpt-design.github.io/muse-beauty-experience/. Confirmar estado do GitHub Pages e aplicação no browser público antes de anunciar como disponível. As capturas e validação pública são externas ao build.

## Checkpoint 6 — comparação de sobrancelhas e isolamento

Brow tem quatro fotografias macro com enquadramento constante, recurso preservado em `originals/brows.png`. A configuração Nail-only foi testada e não solicitou fotografia de abertura ou código dos módulos desativados. A análise de píxeis confirmou mudanças localizadas na composição de batom e verniz. Repetir `node qa/config-and-masks.cjs` para validar estes limites.

Próximo passo exato após este commit: confirmar publicação da árvore de `dist/`, repetir `qa/verify.cjs` no endereço público, guardar capturas e validar a SHA. A versão da fonte neste checkpoint é recuperável no histórico de `main`.

## Entrega verificada

- Demo pública: https://oracledigitalpt-design.github.io/muse-beauty-experience/
- Fonte usada na publicação: `ac9524e75a70f23a3a265feeb4c4b58677799bde`.
- Commit no ramo `gh-pages`: `c6bdd5fed86784ded51dc0feb7ac656e31e7ac3a`. GitHub Pages concluiu a publicação e os 41 ficheiros públicos correspondem à árvore local.
- QA público passou em Chromium desktop, Chromium com Pixel 7 emulado e WebKit com iPhone 13 emulado. Confirmados arraste, navegação e limites, pigmentação, acabamento e decoração, variantes fotográficas de cabelo/pestanas/sobrancelhas, persistência, remoção, total, duração e confirmação local. Os testes de configuração Nail-only e isolamento de máscaras também passaram.
- A ativação de SoundMotion e do som do talão foi verificada no navegador depois do gesto. Falta validação auditiva e tátil num dispositivo físico. A vibração depende do suporte do navegador e do dispositivo.
- Para retomar, começa pela configuração `dist/config.js`; as extensões vivem em `dist/studios/`. Originais e exportações estão mapeados em `ASSETS.md`. A integração com uma agenda futura pode consumir o resumo que entra no Receipt, mediante decisão comercial separada.

## REV02 — checkpoint de entrada

Base pública preservada no mesmo projeto e endereço. Escopo: eliminar fotografias duplicadas, tornar a fotografia principal o builder móvel, substituir o perfil visual e sonoro pesado com extensões Feather e validar cada controlo e o percurso de compra. A gravação é uma referência privada e fica fora do repositório. Próximo passo: integrar Feather, corrigir os controlos e associar o acervo ImageGen novo apenas aos serviços repetidos.

## REV02 Feather checkpoint
Feather Motion and Sound, borderless controls, duplicate preview removed, mobile touch sizing, empty checkout guard. Existing seven studios retained. Pending photographic differentiation, mask QA, device and deployment verification.

## REV02 Feather checkpoint
Source: Feather Sound already present; Feather Motion, immediate bag update, no vibration, main visual only, borderless controls, 44px touch targets and empty checkout guard committed. JS syntax checked. Pending: new distinct photography, physical audio and browser QA. Publish dist tree to gh-pages; do not claim full REV02 acceptance.
