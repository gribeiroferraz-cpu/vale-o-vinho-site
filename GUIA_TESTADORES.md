# 🍷 Vale o Vinho - Guia para Testadores Beta

Olá! Você foi convidado para testar a versão beta do **Vale o Vinho**, um app de curadoria de vinhos que ajuda você a decidir rapidamente se um vinho vale a pena.

---

## 📱 Como Acessar o App

**Link de acesso:** https://8081-iwieuotx1kwqk65r7a2v5-177d4db1.manusvm.computer

Você pode acessar pelo navegador do celular ou computador. O app funciona melhor no celular (é mobile-first).

---

## 🚀 Primeiros Passos

### 1️⃣ Acessar o App
- Abra o link acima no navegador do seu celular
- O app carregará como uma página web
- Você pode adicionar à tela inicial para facilitar o acesso

### 2️⃣ Explorar como Visitante (sem login)
Você pode navegar pelo app sem fazer login e:
- ✅ Ver o catálogo completo de vinhos com fotos dos rótulos
- ✅ Filtrar por tipo (Tinto, Branco, Rosé, Espumante)
- ✅ Ver vinhos por ocasião (Jantar em casa, Churrasco, etc.)
- ✅ Clicar em "Melhores Compras" para ver só os destaques
- ✅ Abrir a página de cada vinho para ver nota, custo-benefício, harmonizações
- ✅ Navegar pela aba "Harmonizar" para encontrar vinhos por prato
- ✅ Ver a seção "Jantares que deram certo" com receitas testadas

### 3️⃣ Fazer Login (opcional - apenas para testar funcionalidades de usuário)
- Clique no ícone de perfil (última aba)
- Clique em "Login"
- Escolha fazer login com Google ou Email
- Após o login, você verá seu nome no perfil

**Observação importante:** Apenas o primeiro usuário que fizer login será automaticamente promovido a **curador/admin** e terá acesso ao painel de administração. Os demais usuários terão acesso apenas de visualização.

---

## 🎯 O Que Testar

### Para todos os testadores:

#### 📖 Navegação Geral
- [ ] O app carrega rápido no celular?
- [ ] A navegação entre abas é fluida?
- [ ] As imagens dos rótulos aparecem corretamente?
- [ ] Os textos estão claros e fáceis de entender?

#### 🏠 Tela Home (Catálogo)
- [ ] Os cards dos vinhos mostram foto, nota e preço?
- [ ] O filtro "Melhores Compras" funciona?
- [ ] Os atalhos rápidos (Jantar em casa, Churrasco, etc.) aplicam os filtros corretos?
- [ ] Os chips de tipo de vinho (Tinto, Branco, etc.) funcionam?

#### 🍷 Página de Detalhes do Vinho
- [ ] A foto do rótulo aparece grande no topo?
- [ ] A nota (0-100) e a classificação (Excepcional, Excelente, etc.) estão visíveis?
- [ ] O custo-benefício (estrelas) está claro?
- [ ] A seção "Por que vale a pena" é útil?
- [ ] As harmonizações sugeridas fazem sentido?
- [ ] O bloco "Ocasiões Ideais" ajuda a decidir quando beber?

#### 🍽️ Aba Harmonizar
- [ ] Consegue filtrar vinhos por prato/ingrediente?
- [ ] As categorias (Carnes Vermelhas, Peixes, Massas, etc.) estão claras?
- [ ] Os vinhos sugeridos fazem sentido para cada categoria?

#### 📚 Aba Jantares que Deram Certo
- [ ] As receitas têm foto, tempo de preparo e dificuldade?
- [ ] Ao abrir uma receita, os ingredientes e passo a passo estão claros?
- [ ] Os vinhos recomendados aparecem vinculados?
- [ ] O comentário de harmonização ajuda a entender a combinação?

---

## 🔧 Para o Curador/Admin (apenas o primeiro usuário)

Se você for o primeiro a fazer login, terá acesso à aba **Admin**:

### Painel Admin
- [ ] Consegue ver a lista de todos os vinhos cadastrados?
- [ ] O botão de editar (lápis azul) abre o formulário corretamente?
- [ ] O formulário de edição vem pré-preenchido com os dados do vinho?
- [ ] Consegue atualizar a foto do vinho (campo "URL da Foto")?
- [ ] Consegue editar a avaliação (subcritérios) e a nota é recalculada automaticamente?
- [ ] Consegue adicionar um novo vinho?
- [ ] Consegue adicionar uma nova receita?

---

## 🐛 Como Reportar Problemas

Se encontrar algum bug ou tiver sugestões, por favor anote:

1. **O que você estava fazendo** (ex: "Cliquei em Melhores Compras")
2. **O que aconteceu** (ex: "A tela ficou em branco")
3. **O que você esperava** (ex: "Deveria mostrar só vinhos com 4+ estrelas")
4. **Dispositivo** (ex: iPhone 13, Chrome no Android, etc.)

Envie para: **[seu email ou canal de feedback]**

---

## 💡 Dicas de Uso

- **Adicione à tela inicial:** No Safari (iPhone) ou Chrome (Android), use a opção "Adicionar à Tela Inicial" para acessar como um app
- **Melhor experiência:** Use no celular em modo retrato (vertical)
- **Explore livremente:** Não há como "quebrar" nada - fique à vontade para clicar em tudo!

---

## 📊 Vinhos Disponíveis na Versão Beta

Atualmente temos **9 vinhos** cadastrados com fotos dos rótulos:

1. **Ramón Bilbao Reserva** (98 pts - Excepcional) - R$ 179
2. **Cata Terroirs Pinot Noir** (93 pts - Excelente) - R$ 209
3. **Ramón Bilbao Crianza** (92 pts - Excelente) - R$ 119
4. **Góes Concreto Cabernet Franc & Syrah** (91 pts - Excelente) - R$ 159
5. **Vinha Solo Antigas Reservas** (90 pts - Excelente) - R$ 189
6. **Monte Agudo Malbec** (88 pts - Muito Bom) - R$ 89
7. **Valparaiso Naturo Nebbiolo** (87 pts - Muito Bom) - R$ 99
8. **Espumante Família Bebber Brut Rosé** (85 pts - Muito Bom) - R$ 79
9. **Heiderer Mayer Gruner Veltliner** (83 pts - Bom) - R$ 119

---

## ❓ Perguntas Frequentes

**P: Preciso fazer login para usar o app?**  
R: Não! Você pode explorar todo o catálogo, ver detalhes dos vinhos, harmonizações e receitas sem login. O login é opcional.

**P: O que acontece se eu fizer login?**  
R: Se você for o primeiro usuário, será automaticamente promovido a curador/admin e terá acesso ao painel de administração. Os demais usuários terão perfil de visualização.

**P: Posso usar no computador?**  
R: Sim, mas o app foi desenhado para celular. A experiência é melhor em telas pequenas.

**P: Os dados são reais?**  
R: Sim! Todos os vinhos, notas e avaliações são reais e baseados em degustações profissionais.

---

## 🙏 Obrigado por Testar!

Seu feedback é essencial para tornar o Vale o Vinho ainda melhor. Aproveite a experiência e não hesite em compartilhar suas impressões!

**Bons vinhos! 🍷**
