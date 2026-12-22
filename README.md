# Vem a Mim: landing page

Página de cestas de presente da Vem a Mim (Criciúma, SC). HTML, CSS e JavaScript puros, sem instalação nem build: abra `index.html` no navegador.

## O que editar

- **WhatsApp:** preencha `whatsapp` em `config.js`. Vazio, o pedido segue pelo direct do Instagram.
- **Aviso do topo** (Natal, Dia das Mães etc.): `aviso` em `config.js`, com data para sumir. Com `motivo: "Natal"`, a cesta e as opções de Natal também somem nessa data.
- **Textos:** `index.html`.
- **Opções do pedido** (para quem, motivo, cesta de referência): listas no início de `script.js`.
- **Fotos e vídeos:** pastas `img/` e `video/`. Cada vídeo tem uma capa `img/<nome>-capa.webp`.
- **Cores e tipografia:** variáveis no topo de `style.css`, conforme o manual da marca.
- **Endereço:** https://vemamimcestas.com.br, publicado pela Cloudflare (app `vem-a-mim-cestas`, configurado em `wrangler.jsonc`) a partir da `main`. O GitHub Pages mantém uma cópia. Se mudar de domínio, atualize `og:image`, `og:url` e `canonical` em `index.html`.

As fontes Caprasimo e DM Sans são distribuídas sob a SIL Open Font License.
