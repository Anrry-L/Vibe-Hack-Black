# TECE · Tradição, Encontros, Cultura e Economia

> **Tecendo raízes, encontros e futuros.**

MVP da TECE, criado no hackathon **Vibe Hack Black** (tema: *Inovação negra: das nossas raízes aos desafios do presente*).

A TECE é uma rede social no estilo LinkedIn para a cultura afro-brasileira. Produtores culturais (trancistas, ateliês, grupos de dança, nações de maracatu, mestres de capoeira, cozinheiras, feiras) ganham um lugar permanente para serem **encontrados, validados, contratados e remunerados**. O público encontra eventos e serviços próximos, sabe quem é organizador confiável e consegue diferenciar quem faz a cultura de quem só usa a estética.

## O problema

Em Pernambuco, 62,5% de quem é dono de negócio é negro, mas esses empreendedores ganham em média quase metade dos brancos e só 20,3% dos negócios são formalizados. A produção cultural negra depende do boca a boca, de stories que somem e de grupos de WhatsApp. **Não falta cultura negra: falta estrutura para transformar essa produção em circulação, reconhecimento e renda.** (Fontes: DataSebrae/PNAD Contínua, Sebrae PE, MinC, MTur.)

## O que o MVP faz

| Jornada | Onde |
| --- | --- |
| Cadastro com escolha entre **Público** (grátis) e **Produtor Cultural** | `/cadastro` |
| Busca de eventos por texto, cidade, bairro, categoria, cultura, data, preço e acessibilidade | `/eventos` |
| Página do evento com organizador, comentários e botão **"Eu vou"** | `/evento/:id` |
| Perfil do produtor com serviços, portfólio, agenda, território, **selo verificado**, avaliações e **Raiz → Presente** | `/produtor/:id` |
| Seguir produtores (público) e **conectar** produtores entre si (parcerias) | perfil |
| **Pedidos de interesse e orçamento**, respondidos no painel do produtor | perfil e `/painel` |
| Feed onde **só produtores publicam** e o público comenta e curte | `/feed` |
| **Planos** Raiz (grátis), Semente e Comunidade, com pagamento simulado e bloqueio do produtor sem plano | `/planos` |
| Painel do produtor: métricas, pedidos, eventos, edição de perfil e pedido de verificação | `/painel` |
| Área do público: agenda, pedidos, quem segue e edição de perfil (avatar, interesses, e-mail e senha) | `/minha-conta` |
| Mapa com os eventos perto da localização atual, filtro por raio e categoria | `/mapa` |
| Comentários: o autor edita e apaga; o produtor modera os do próprio evento ou post | eventos e feed |
| Sobre nós: objetivo do projeto | `/sobre` |

### Regras de negócio
- Público é sempre gratuito: comenta, curte, segue, diz "Eu vou", avalia e faz pedidos. Não publica.
- Produtor sem plano não publica nada e vê o aviso para escolher um plano.
- **Raiz** (grátis): perfil completo, até 2 eventos ativos, recebe pedidos de interesse.
- **Semente** (R$ 19,90/mês ou R$ 199/ano): eventos ilimitados, posts no feed, orçamentos e selo verificado.
- **Comunidade** (R$ 49,90/mês ou R$ 499/ano): tudo do Semente e destaque na página inicial.

Os limites ficam em `src/config/plans.ts` e são verificados em `src/services`.

## Como rodar

Requisito: Node.js 18 ou superior.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera a pasta dist/ (site estático)
npm run preview   # serve o build
```

### Contas de demonstração (senha `1234`)

| Conta | Perfil |
| --- | --- |
| `usuario@tece.app` | Ana Clara, público |
| `produtora@tece.app` | Dandara Tranças, produtora no plano Semente e verificada |
| `atelie@tece.app` | Ateliê Ewà Moda Afro, plano Comunidade |

A tela **Entrar** tem botões de acesso rápido. O botão **Restaurar dados de exemplo**, na barra verde do topo, volta tudo ao estado inicial.

### Roteiro de demo (3 minutos)
1. Na home, busque **"maracatu"** ou clique em "tranças".
2. Abra a **Oficina de Tranças Nagô**, entre como Ana Clara, clique em **Eu vou** e comente.
3. Vá ao perfil da **Dandara Tranças**: mostre o selo, as avaliações e a seção **Raiz → Presente**. Envie um **pedido de orçamento**.
4. Entre como Dandara: o pedido aparece no **Painel → Pedidos**. Responda.
5. Saia, crie uma conta nova de **Produtor Cultural**: o painel fica bloqueado até escolher um plano. Escolha o Raiz e publique um evento.

## Hospedagem

O build é um site estático com `HashRouter` e `base: './'`, então funciona em qualquer hospedagem sem configuração extra:

- **Vercel / Netlify**: importe o repositório. Build `npm run build`, pasta `dist`.
- **GitHub Pages**: publique a pasta `dist` (por exemplo com a action `actions/deploy-pages`).

## Arquitetura

```
src/
├── config/        # Tudo que é configurável: culturas, categorias, planos, bairros, acessibilidade, marca
├── types/         # Modelos de domínio (User, CultureEvent, Post, Review, ServiceRequest...)
├── data/seed.ts   # Dados de exemplo do Recife (pessoas e negócios fictícios)
├── store/db.ts    # "Banco" local (localStorage) reativo com useSyncExternalStore
├── services/      # Regras de negócio: auth, users, events, social, requests
├── hooks/         # useCurrentUser
├── components/    # Layout, Logo, cartões, comentários, Raiz → Presente, rotas protegidas
├── pages/         # Uma tela por rota
├── styles/theme.css  # Paleta e fontes (variáveis CSS)
└── utils/         # Datas, preços e textos em pt-BR
```

- **React 19 + TypeScript + Vite**, React Router e Leaflet (mapa com OpenStreetMap/CARTO, carregado só na página do mapa). Sem backend: os dados ficam no navegador para a demo rodar em qualquer lugar.
- As telas só falam com `src/services`. Para ir para produção, basta reimplementar os serviços sobre uma API real (Supabase, Firebase ou um backend próprio) com as mesmas assinaturas. As telas não mudam.
- As permissões (quem publica, limites de plano, quem recebe orçamento) ficam centralizadas nos serviços, e não espalhadas na interface.

### Paleta, modo escuro e modo claro
A paleta oficial fica em `src/styles/theme.css`:

| Cor | HEX | Uso |
| --- | --- | --- |
| Laranja principal | `#F58218` | destaques, botões e grafismos |
| Preto | `#0C0B09` | fundo principal |
| Marrom escuro | `#2E1B0C` | degradê do fundo |
| Marrom dos cards | `#1C1814` | blocos de conteúdo |
| Branco quente | `#F6F0E8` | títulos e textos principais |
| Bege acinzentado | `#CBBFB3` | textos secundários e rodapé |

O site abre no **modo escuro** (a paleta oficial). O botão de sol/lua no topo troca para o **modo claro**, e a escolha fica salva no navegador. Todas as telas usam só as variáveis do tema.

### Expandir para outras culturas
A cultura é um campo configurável. Para incluir culturas indígenas, quilombolas, ciganas e outras, ative ou adicione a cultura em `src/config/cultures.ts` e associe categorias em `src/config/categories.ts`. Nenhuma tela precisa ser refeita.

### Identidade visual
A logo oficial fica em `src/assets/brand/`, já sem fundo: `logo-dark.webp` (letras claras, para fundo escuro), `logo-light.webp` (letras escuras, para o modo claro) e `mark.webp` (só o "T" trançado). O componente `src/components/Logo.tsx` escolhe a versão certa conforme o tema. Tipografia: Sora (títulos) e Poppins (texto).

As fotos de eventos, posts e portfólio são fotos reais da **Wikimedia Commons**, com licenças livres (`src/config/photos.ts`). Elas são carregadas direto da Commons; se não carregarem (sem internet ou bloqueio), aparece a ilustração da categoria (`src/components/Thumb.tsx`). Em produção, entram as fotos enviadas pelos próprios produtores.

#### Créditos das fotos
Autor e licença de cada foto estão na página do arquivo:

- [Long cornrows.jpg](https://commons.wikimedia.org/wiki/File:Long_cornrows.jpg)
- [Maracatu Nação - Recife, Pernambuco, Brazil.jpg](https://commons.wikimedia.org/wiki/File:Maracatu_Na%C3%A7%C3%A3o_-_Recife%2C_Pernambuco%2C_Brazil.jpg)
- [Woman dancing african dance in the street, São Paulo downtown.jpg](https://commons.wikimedia.org/wiki/File:Woman_dancing_african_dance_in_the_street%2C_S%C3%A3o_Paulo_downtown.jpg)
- [Artesanato feira Caruaru.jpg](https://commons.wikimedia.org/wiki/File:Artesanato_feira_Caruaru.jpg)
- [African Textile Design Pattern.jpg](https://commons.wikimedia.org/wiki/File:African_Textile_Design_Pattern.jpg)
- [Afro-Brasilian Dancer Kelly Baldonado - Dun Laoghaire 2009 (3876573276).jpg](https://commons.wikimedia.org/wiki/File:Afro-Brasilian_Dancer_Kelly_Baldonado_-_Dun_Laoghaire_2009_%283876573276%29.jpg)
- [Roda de capoeira1.jpg](https://commons.wikimedia.org/wiki/File:Roda_de_capoeira1.jpg)
- [Acaraje-Baiana.jpg](https://commons.wikimedia.org/wiki/File:Acaraje-Baiana.jpg)
- [Music instrument alfaia.jpg](https://commons.wikimedia.org/wiki/File:Music_instrument_alfaia.jpg)
- [Box Braids.jpg](https://commons.wikimedia.org/wiki/File:Box_Braids.jpg)
- [Maracatu Nação - Recife, Pernambuco, Brazil(2).jpg](https://commons.wikimedia.org/wiki/File:Maracatu_Na%C3%A7%C3%A3o_-_Recife%2C_Pernambuco%2C_Brazil%282%29.jpg)
- [Samba de Roda do Recôncavo - Bahia - 3909 010.jpg](https://commons.wikimedia.org/wiki/File:Samba_de_Roda_do_Rec%C3%B4ncavo_-_Bahia_-_3909_010.jpg)
- [Feira de artesanato em Viçosa 02.jpg](https://commons.wikimedia.org/wiki/File:Feira_de_artesanato_em_Vi%C3%A7osa_02.jpg)
- [Cornrows Into Braided Bun.JPG](https://commons.wikimedia.org/wiki/File:Cornrows_Into_Braided_Bun.JPG)
- [Senegalese braids.jpg](https://commons.wikimedia.org/wiki/File:Senegalese_braids.jpg)
- [Maracatu Estrelha Brilhante do Recife - 0144.jpg](https://commons.wikimedia.org/wiki/File:Maracatu_Estrelha_Brilhante_do_Recife_-_0144.jpg)
- [Alberto Henschel - Negra com turbante.jpg](https://commons.wikimedia.org/wiki/File:Alberto_Henschel_-_Negra_com_turbante.jpg)
- [Capoeira-three-berimbau-one-pandeiro.jpg](https://commons.wikimedia.org/wiki/File:Capoeira-three-berimbau-one-pandeiro.jpg)
- [Baiana do acaraje.jpg](https://commons.wikimedia.org/wiki/File:Baiana_do_acaraje.jpg)
- [Abe agbe afoxe.jpg](https://commons.wikimedia.org/wiki/File:Abe_agbe_afoxe.jpg)
- [Samba de Roda do Recôncavo - Bahia - 3909 005.jpg](https://commons.wikimedia.org/wiki/File:Samba_de_Roda_do_Rec%C3%B4ncavo_-_Bahia_-_3909_005.jpg)

## Fora do MVP (visão de futuro)
Pagamento real (Pix e cartão), chat entre público e produtor, app mobile, mapa interativo, marketplace de produtos, curadoria comunitária para o selo, páginas de coletivo com vários integrantes e expansão para outras culturas.

---

> *"A TECE não cria cultura afro-brasileira; ela cria o lugar onde ela pode ser encontrada, reconhecida, frequentada e remunerada."*
