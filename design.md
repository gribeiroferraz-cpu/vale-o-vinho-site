# Wine Curator - Design Document

## Visão Geral
Aplicativo de curadoria de vinhos para público leigo, focado em decisões rápidas de compra. Visual limpo, moderno, com destaque para fotos de rótulos.

## Orientação e Uso
- **Orientação**: Portrait (9:16)
- **Uso**: Uma mão (thumb zone)
- **Estilo**: iOS nativo seguindo Apple Human Interface Guidelines

---

## Screen List

### 1. Home (Catálogo)
Tela principal com catálogo visual filtrável de vinhos.

### 2. Wine Detail
Página completa do vinho com todas as informações.

### 3. Filters (Modal/Sheet)
Bottom sheet com filtros simplificados.

### 4. Admin Panel (Tab)
Painel de administração para curador (protegido por login).

### 5. Add/Edit Wine (Modal)
Formulário completo para cadastro/edição de vinhos.

### 6. Profile/Settings
Configurações e informações do usuário admin.

---

## Primary Content and Functionality

### Home Screen (Catálogo)
- **Header**: Logo + título "Wine Curator"
- **Toggle "Melhores Compras"**: Destaque no topo
- **Search Bar**: Busca por nome do vinho
- **Filter Chips**: Tinto, Branco, Rosé, Espumante
- **Wine Cards Grid**: 2 colunas
  - Foto do rótulo (destaque)
  - Nota Final + legenda (ex: "90 — Excelente")
  - Custo-Benefício (5 ícones de taça/estrela)
  - Selo "Melhor Compra" quando aplicável
- **FAB**: Botão flutuante para adicionar vinho (apenas admin)

### Wine Detail Screen
- **Hero Image**: Foto do rótulo em destaque
- **Score Badge**: Nota Final grande + legenda
- **Cost-Benefit**: 5 ícones visuais
- **Info Cards**:
  - "Por que vale a pena" (resumo 2-3 linhas)
  - Harmonizações (3 sugestões com ícones)
  - Quando beber (agora/guardar)
- **Purchase Links**: Lista de lojas com preços
- **Wine Details**: País, região, uva, safra, produtor

### Admin Panel
- **Wine List**: Lista editável de vinhos cadastrados
- **Stats**: Total de vinhos, média de notas
- **Quick Actions**: Adicionar vinho, exportar dados

### Add/Edit Wine Form
- **Photo Upload**: Foto do rótulo
- **Basic Info**: Nome, produtor, safra, país, região, uvas, estilo
- **Price**: Preço de referência
- **Scoring Section** (com subcritérios):
  - Aparência (0-5): Limpidez, Cor, Aspecto
  - Aromas (0-25): Intensidade, Complexidade, Qualidade
  - Paladar (0-40): Ataque, Estrutura, Intensidade, Persistência
  - Harmonia (0-20): Equilíbrio, Elegância, Integração
  - Potencial (0-10): Tipicidade, Guarda
- **Cost-Benefit**: Slider 1-5
- **Comments**: Curto e longo
- **Purchase Links**: Lista dinâmica de lojas

---

## Key User Flows

### Flow 1: Descobrir Vinho (Usuário Leigo)
1. Abre app → Home com catálogo
2. Ativa toggle "Melhores Compras"
3. Filtra por "Tinto" usando chips
4. Toca em card do vinho
5. Vê detalhes → "Por que vale a pena"
6. Toca "Onde Comprar" → abre link da loja

### Flow 2: Cadastrar Vinho (Admin)
1. Login como admin
2. Toca FAB "+" ou vai para aba Admin
3. Preenche formulário com subcritérios
4. Sistema calcula Nota Final automaticamente
5. Salva → vinho aparece no catálogo

### Flow 3: Filtrar Vinhos
1. Toca ícone de filtro ou chip
2. Bottom sheet abre com filtros
3. Ajusta: Nota mínima, Custo-Benefício, Faixa de preço
4. Aplica → catálogo atualiza

---

## Color Choices

### Paleta Principal
- **Primary (Vinho/Burgundy)**: `#722F37` - Cor principal, botões, destaques
- **Primary Light**: `#8B4049` - Estados hover/pressed
- **Primary Dark**: `#5A252C` - Textos importantes

### Superfícies
- **Background**: `#FAFAFA` (light) / `#121212` (dark)
- **Card**: `#FFFFFF` (light) / `#1E1E1E` (dark)
- **Elevated**: `#F5F5F5` (light) / `#2A2A2A` (dark)

### Texto
- **Primary Text**: `#1A1A1A` (light) / `#FFFFFF` (dark)
- **Secondary Text**: `#666666` (light) / `#B3B3B3` (dark)
- **Disabled Text**: `#999999` (light) / `#666666` (dark)

### Acentos
- **Gold (Selo)**: `#D4AF37` - Selo "Melhor Compra"
- **Success**: `#34C759` - Confirmações
- **Warning**: `#FF9500` - Alertas
- **Error**: `#FF3B30` - Erros

### Classificação por Nota
- **Excepcional (95-100)**: `#722F37` (vinho intenso)
- **Excelente (90-94)**: `#8B4049`
- **Muito Bom (85-89)**: `#A65D64`
- **Bom (80-84)**: `#C07A80`
- **Regular (<80)**: `#999999`

---

## Typography Scale

| Type | Size | Weight | Line Height | Use |
|------|------|--------|-------------|-----|
| Title | 32pt | Bold | 40pt | Títulos de tela |
| Subtitle | 20pt | Semibold | 28pt | Seções |
| Body | 16pt | Regular | 24pt | Texto principal |
| Body Bold | 16pt | Semibold | 24pt | Destaques |
| Caption | 14pt | Regular | 20pt | Informações secundárias |
| Small | 12pt | Regular | 16pt | Labels, badges |

---

## Spacing System (8pt Grid)

- **xs**: 4pt
- **sm**: 8pt
- **md**: 12pt
- **lg**: 16pt
- **xl**: 24pt
- **xxl**: 32pt

---

## Component Specifications

### Wine Card
- Width: 50% - 12pt (2 colunas com gap)
- Aspect ratio foto: 3:4
- Border radius: 12pt
- Shadow: subtle (elevation 2)
- Padding: 12pt

### Score Badge
- Size: 48pt x 48pt (circular)
- Font: 20pt bold
- Border: 2pt solid primary

### Cost-Benefit Icons
- Size: 16pt cada
- Spacing: 4pt
- Filled: Primary color
- Empty: Gray outline

### Bottom Sheet (Filters)
- Border radius top: 24pt
- Handle: 40pt x 4pt centered
- Max height: 70% da tela

### Touch Targets
- Mínimo: 44pt x 44pt
- Botões: 48pt altura
- Cards: área inteira clicável

---

## Navigation Structure

```
Tab Bar (bottom):
├── Home (house.fill) - Catálogo
├── Search (magnifyingglass) - Busca
├── Admin (plus.circle.fill) - Adicionar/Admin *
└── Profile (person.fill) - Perfil/Settings

* Tab Admin visível apenas para usuários autenticados como curador
```

---

## Responsive Behavior

- **iPhone SE**: 2 colunas, cards menores
- **iPhone 14**: 2 colunas, tamanho padrão
- **iPhone 14 Pro Max**: 2 colunas, mais espaço
- **iPad**: 3-4 colunas (futuro)

---

## Accessibility

- Contraste mínimo: 4.5:1
- Labels em todos os ícones
- Suporte a VoiceOver
- Tamanho de fonte dinâmico
