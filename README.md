# Thiago Krautz — Performance Digital

Landing page de alta conversão para serviços de criação de LPs, websites e mini bios Instagram. Voltada para gestores de tráfego pago, PMEs e agências boutique.

**Live:** [thiagolp.edatica.com.br](https://thiagolp.edatica.com.br) · [thiagolp.pages.dev](https://thiagolp.pages.dev)

---

## Stack

- HTML5 semântico
- CSS puro (sem framework, sem build) — design tokens em `:root`, motion via CSS transitions + IntersectionObserver
- JavaScript vanilla (~5 KB) — sem dependências externas
- Deploy via **Cloudflare Pages**

## Estrutura

```
.
├── index.html              # Página principal
├── styles.css              # Design system + componentes + motion
├── script.js               # Mobile nav, scroll progress, reveals, magnetic CTAs
├── 404.html                # Página de erro custom
├── _headers                # Headers HTTP (HSTS, CSP, cache-control)
├── favicon.svg             # Favicon estilizado (K em verde-performance)
├── og-image.png            # Open Graph preview (1200x630)
├── apple-touch-icon.png    # iOS home screen icon
├── assets/
│   └── thiago-krautz.jpg   # Foto da seção Sobre
└── _meta/                  # Artefatos internos (design brief, copy, SEO, QA)
    ├── design-brief.json
    ├── copy.json
    ├── seo.json
    ├── qa-report.json
    ├── post-deploy-audit.json
    └── generate-images.py  # Script que gera og-image + apple-touch-icon
```

## Design

- **Estética:** dark-performance — fala a linguagem do gestor de tráfego (Looker / Meta Ads)
- **Paleta:**
  - Background: `#0A0B0E`
  - Primary (verde-performance): `#00E27A`
  - Texto: `#F5F7FA` (contraste AAA)
- **Tipografia:**
  - Títulos: Space Grotesk (500/600)
  - Corpo: Inter (400/500)
  - Detalhes técnicos: JetBrains Mono
- **Layout:** Editorial Assimétrico — hero left-aligned, serviços como listing editorial com underline-on-hover, depoimentos como pull quotes full-width

## Estrutura da página (ordem otimizada para conversão)

1. **Hero** — promessa + CTA primário + métricas
2. **Serviços** — 3 ofertas (LP, sites, mini bio)
3. **Depoimentos** — social proof cedo (estratégia anti-ceticismo)
4. **Processo** — 4 etapas como timeline vertical
5. **CTA intermediário** — porta de saída pra quem já decidiu
6. **Sobre** — autoridade do dono
7. **FAQ** — destrói objeções finais (5 perguntas)
8. **CTA final** — WhatsApp direto, fricção mínima

## Performance (PageSpeed Mobile)

- Performance: **97-100**
- Acessibilidade: **97**
- Best Practices: **100**
- SEO: **100**
- LCP < 1.5s, CLS = 0, TBT = 0

## Deploy

```bash
# Local dev server
python3 -m http.server 8000

# Deploy production (Cloudflare Pages via wrangler)
npx wrangler pages deploy . --project-name=thiagolp --branch=main
```

## Headers de segurança aplicados

- HSTS (2 anos, preload)
- CSP com diretivas restritivas
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Permissions-Policy (camera, mic, geo, topics negadas)
- Referrer-Policy: strict-origin-when-cross-origin

## Gerado pelo ecossistema [WebCraft](https://github.com/thiagoktz/webcraft-ecosystem)

Pipeline executado: `site-pro-max`
→ Design Agent → SEO Agent → Copy Agent → WebCraft Agent → QA Agent

---

© 2026 Thiago Krautz · Performance Digital
