# Project TODO

## Setup e Configuração
- [x] Configurar tema de cores (burgundy/vinho)
- [x] Configurar banco de dados com modelo Wine
- [x] Configurar modelo PurchaseLink

## Catálogo Público (Home)
- [x] Tela Home com grid de cards de vinhos
- [x] Card de vinho com foto, nota, custo-benefício
- [x] Selo "Melhor Compra" nos cards elegíveis
- [x] Toggle "Melhores Compras" no topo
- [x] Chips de filtro por estilo (Tinto, Branco, Rosé, Espumante)

## Página de Detalhes do Vinho
- [x] Hero image com foto do rótulo
- [x] Badge de nota com legenda
- [x] Custo-benefício visual (5 ícones)
- [x] Seção "Por que vale a pena"
- [x] Harmonizações sugeridas
- [x] Quando beber (agora/guardar)
- [x] Lista de links "Onde Comprar"
- [x] Informações técnicas (país, região, uva, safra)

## Filtros
- [x] Bottom sheet de filtros
- [x] Filtro por nota mínima (80+, 85+, 90+)
- [x] Filtro por custo-benefício (4+, 5)
- [x] Filtro por faixa de preço
- [x] Filtro por país/região
- [x] Filtro por uva (em "mais filtros")

## Painel Admin
- [x] Tab Admin (visível apenas para curador logado)
- [x] Lista de vinhos cadastrados
- [x] Botão adicionar vinho
- [x] Editar vinho existente
- [x] Excluir vinho

## Formulário de Cadastro/Edição
- [x] Upload de foto do rótulo (via URL)
- [x] Campos básicos (nome, produtor, safra, país, região, uvas, estilo)
- [x] Campo de preço de referência
- [x] Subcritérios de Aparência (Limpidez 0-2, Cor 0-2, Aspecto 0-1)
- [x] Subcritérios de Aromas (Intensidade 0-8, Complexidade 0-10, Qualidade 0-7)
- [x] Subcritérios de Paladar (Ataque 0-8, Estrutura 0-12, Intensidade 0-10, Persistência 0-10)
- [x] Subcritérios de Harmonia (Equilíbrio 0-8, Elegância 0-6, Integração 0-6)
- [x] Subcritérios de Potencial (Tipicidade 0-5, Guarda 0-5)
- [x] Cálculo automático da Nota Final
- [x] Validação de limites máximos por subcritério
- [x] Campo Custo-Benefício (1-5)
- [x] Campos de comentários (curto e longo)
- [ ] Lista dinâmica de links de compra

## Autenticação
- [x] Login para admin/curador
- [x] Proteção de rotas admin
- [x] Logout

## Branding
- [x] Gerar logo do app
- [x] Configurar app.config.ts com nome e logo

## Rebranding
- [x] Renomear app para "Vale o Vinho"
- [x] Gerar novo logo
- [x] Atualizar app.config.ts

## Harmonização e Ocasiões
- [x] Adicionar campo de ocasiões aos vinhos (jantar entre amigos, levar para jantar, churrasco, etc.)
- [x] Criar tela de Harmonizações
- [x] Filtro por prato/ingrediente principal
- [x] Exibir vinhos com selo "Vale o Vinho para esse prato"
- [x] Lista de categorias de pratos (carnes, peixes, massas, queijos, etc.)

## Receitas Testadas
- [x] Criar modelo de Receita no banco de dados
- [x] Campos: nome, ingredientes, passo a passo, tempo de preparo, dificuldade
- [x] Vinculação de vinhos recomendados para cada receita
- [x] Criar tela de listagem de receitas
- [x] Criar tela de detalhes da receita
- [x] Criar formulário admin para cadastro de receitas

## Ajustes de Produto - Segunda Iteração

### Home (Catálogo)
- [x] Adicionar CTA no topo: "Vale o vinho para o quê hoje?"
- [x] Adicionar atalhos rápidos (chips): Jantar em casa, Levar para jantar, Churrasco, Massas/Pizza, Queijos, Dia a dia
- [x] Atalhos devem aplicar filtros automáticos por harmonização e ocasião

### Cards do Catálogo
- [x] Adicionar botão "Onde comprar" nos cards
- [x] Exibir Nota Final + legenda textual (ex: "90 – Excelente")

### Seção de Receitas
- [x] Renomear "Receitas" para "Jantares que deram certo"
- [x] Adicionar campo de comentário explicando por que a harmonização funciona
- [x] Vincular receitas aos vinhos do catálogo com nota de harmonização

### Admin
- [ ] Adicionar campo de associação com receitas no cadastro de vinhos

## Bugs Reportados
- [x] Corrigir atribuição automática de role admin no primeiro login

## Ajustes Finais - Clareza e Linguagem Leiga
- [x] Adicionar subtítulo na Home: "Escolha o vinho certo em poucos segundos"
- [ ] Reorganizar hierarquia de filtros: 1) Ocasião 2) Melhores Compras 3) Tipo de vinho
- [x] Substituir "Todos" por textos leigos nos filtros (Qualquer nota, Qualquer, Qualquer preço)
- [x] Adicionar categoria "Cogumelos / Vegetarianos" na harmonização
- [x] Melhorar cards de Jantares: foto, tempo, vinhos, selo "Funcionou"
- [x] Garantir blocos obrigatórios no detalhe do vinho
- [x] Corrigir "Sobre o Wine Curator" para "Sobre o Vale o Vinho"

## Bug Crítico - Autenticação Admin
- [x] Investigar por que role admin não está sendo atribuído ao primeiro usuário
- [x] Corrigir lógica de atribuição de role
- [x] Validar que usuário g.ribeiroferraz@gmail.com recebe role admin

## Bug Persistente - Admin Access
- [x] Verificar se hook useAuth está carregando role corretamente
- [x] Verificar se tela Admin está validando role corretamente
- [x] Testar fluxo completo de logout/login

## Importação de Vinhos
- [x] Analisar estrutura da planilha Excel
- [x] Criar script de importação
- [x] Executar importação no banco de dados
- [x] Validar dados importados

## Upload de Fotos dos Vinhos
- [x] Góes Concreto Cabernet Franc & Syrah
- [x] Valparaiso Naturo Nebbiolo
- [x] Monte Agudo Malbec
- [x] Vinha Solo Antigas Reservas
- [x] Cata Terroirs Pinot Noir
- [x] Espumante Família Bebber Brut Rosé
- [x] Heiderer Mayer Gruner Veltliner
- [x] Ramon Bilbao Reserva
- [x] Ramón Bilbao Crianza

## Funcionalidade de Edição de Vinhos
- [x] Adicionar lista de vinhos existentes no painel Admin
- [x] Botão de editar em cada vinho da lista
- [x] Formulário de edição pré-preenchido com dados do vinho
- [x] Capacidade de atualizar foto do vinho
- [x] Salvar alterações no banco de dados

## Cadastro de Receitas
- [x] Risoto de Cogumelos Silvestres
- [x] Magret de Pato com Redução de Vinho Tinto
- [x] Filé de Peixe Branco com Manteiga de Ervas
- [x] Carpaccio de Carne com Parmesão
- [x] Tábua de Frios e Queijos

## Upload de Fotos pelo App
- [x] Criar endpoint de upload de imagens no backend
- [x] Adicionar botão "Escolher Foto" no formulário de vinho
- [x] Adicionar botão "Escolher Foto" no formulário de receita
- [x] Permitir tirar foto com câmera ou escolher da galeria
- [x] Upload automático e preenchimento do campo URL

## Ajuste Visual de Cards
- [x] Alterar fundo dos cards de vinho de cinza para branco

## Links de Compra de Vinhos
- [x] Verificar schema do banco de dados
- [x] Adicionar campo de links no formulário de vinho (Admin)
- [x] Exibir botões de compra na tela de detalhes do vinho
- [x] Permitir adicionar múltiplos links (nome da loja + URL)

## Bug: Erro ao Adicionar Link de Compra
- [x] Corrigir erro "wineId" faltando na query SQL de inserção

## Melhoria de Layout - Aba Jantares
- [x] Reduzir altura da área de imagem nos cards de receita
- [x] Tornar layout mais compacto e proporcional

## Bug: Lista de Receitas Não Aparece no Admin
- [x] Investigar por que receitas existentes não são listadas no painel Admin
- [x] Corrigir query ou componente de listagem
- [x] Permitir edição de receitas existentes

## Correção de Texto - Headline
- [x] Corrigir "Vale o vinho para o quê hoje?" para "Vale o vinho para o que hoje?"

## Conversão para Web App
- [x] Verificar configuração do Expo Web
- [x] Adaptar componentes nativos para web (expo-image-picker)
- [x] Configurar build estático para web
- [x] Build web executado com sucesso (21 rotas geradas)
- [x] Adaptar upload de fotos para funcionar no navegador (input file HTML)
- [x] Criar helper de upload adaptativo (mobile + web)
- [x] Atualizar formulários de vinho e receita com novo helper
- [x] Criar checkpoint após adaptações web
- [ ] Preparar para publicação com URL tradicional
- [ ] Configurar domínio personalizado valeovinho.com.br (domínio já comprado!)

## Deploy Web na Vercel (sem GitHub)
- [x] Verificar configuração de API_URL no frontend
- [x] Configurar CORS no backend para Vercel
- [x] Criar vercel.json para SPA routing
- [x] Rebuild frontend com configurações de produção
- [x] Instalar Vercel CLI
- [x] Criar guia de deploy completo
- [x] Criar script automatizado de deploy
- [ ] Executar deploy (requer login do usuário)
- [ ] Testar aplicação publicada
- [ ] Configurar domínio valeovinho.com.br
- [ ] Testar PWA no iPhone

## Bug Crítico - Site em Branco na Vercel
- [x] Investigar componente de syntax highlighting
- [x] Corrigir validação de linguagens (erro: "ba", "b", "bas")
- [x] Criar patch global para interceptar erros
- [x] Refazer build web
- [x] Gerar novo ZIP para deploy (vale-o-vinho-deploy-fixed.zip)

## Deploy do Backend em Produção
- [x] Verificar estrutura do backend e dependências
- [x] CORS já configurado para aceitar qualquer origin
- [x] Documentar variáveis de ambiente necessárias
- [x] Criar guia completo de deploy (BACKEND_DEPLOY.md)
- [x] Criar Dockerfile otimizado
- [x] Criar railway.json
- [x] Criar render.yaml
- [x] Criar script automatizado (deploy-backend.sh)
- [ ] Executar deploy (usuário)
- [ ] Testar backend em produção
- [ ] Atualizar EXPO_PUBLIC_API_BASE_URL no Vercel
- [ ] Redeploy frontend apontando para backend em produção

## Bug - Frontend não usa URL do Railway
- [x] Extrair vale-o-vinho-deploy-fixed.zip
- [x] Analisar código de configuração de API
- [x] Corrigir para usar URL do Railway (hardcode temporário)
- [x] Rebuild frontend com URL correta
- [x] Gerar novo ZIP para deploy (vale-o-vinho-deploy-FINAL.zip)
- [ ] Testar site na Vercel com backend Railway
