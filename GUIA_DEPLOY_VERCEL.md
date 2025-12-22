# 🚀 Guia de Deploy do Vale o Vinho na Vercel

## ✅ Preparação Concluída

- [x] Frontend buildado com configuração de produção
- [x] CORS configurado no backend (aceita qualquer origin)
- [x] vercel.json criado com SPA routing
- [x] Variável de ambiente EXPO_PUBLIC_API_BASE_URL configurada
- [x] Vercel CLI instalado

---

## 📋 Passo a Passo para Deploy

### 1. Login na Vercel

```bash
cd /home/ubuntu/wine_curator
vercel login
```

**O que vai acontecer:**
- O CLI vai pedir seu email
- Você receberá um email de confirmação
- Clique no link do email para autenticar

---

### 2. Deploy do Projeto

```bash
vercel --prod
```

**Respostas para os prompts:**

| Pergunta | Resposta |
|----------|----------|
| Set up and deploy "~/wine_curator"? | `Y` (Enter) |
| Which scope do you want to deploy to? | Escolha sua conta |
| Link to existing project? | `N` (novo projeto) |
| What's your project's name? | `vale-o-vinho` (ou deixe o padrão) |
| In which directory is your code located? | `.` (Enter - raiz do projeto) |
| Want to override the settings? | `Y` |
| Build Command | `pnpm exec expo export --platform web` |
| Output Directory | `dist` |
| Development Command | (deixe vazio, Enter) |

**⏱️ Tempo estimado:** 2-5 minutos

---

### 3. Resultado Esperado

Ao final, você verá algo como:

```
✅  Production: https://vale-o-vinho-xxx.vercel.app [copied to clipboard]
```

**Essa é a URL pública do seu app!** 🎉

---

## 🧪 Testes Após Deploy

### 1. Testar Navegação

Acesse a URL e teste:

- ✅ Página inicial carrega
- ✅ Clique em um vinho → detalhes aparecem
- ✅ **IMPORTANTE**: Atualize a página (F5) → não deve dar 404
- ✅ Navegue entre abas (Catálogo, Buscar, Harmonizar, Jantares, Perfil)

### 2. Testar Funcionalidades

- ✅ Filtros de vinho funcionam
- ✅ Busca funciona
- ✅ Detalhes de receitas carregam
- ✅ Links "Onde comprar" abrem

### 3. Testar Login (Admin)

- ✅ Clique em "Perfil" → "Login"
- ✅ Faça login com sua conta
- ✅ Verifique se a aba "Admin" aparece
- ✅ Tente adicionar um vinho (upload de foto deve funcionar no navegador)

---

## 📱 Testar como PWA no iPhone

### Passo 1: Abrir no Safari

Abra a URL do Vercel no Safari (não no Chrome!)

### Passo 2: Adicionar à Tela de Início

1. Toque no botão **Compartilhar** (ícone de quadrado com seta para cima)
2. Role para baixo e toque em **"Adicionar à Tela de Início"**
3. Edite o nome se quiser (sugestão: "Vale o Vinho")
4. Toque em **"Adicionar"**

### Passo 3: Testar o App

1. Volte à tela inicial do iPhone
2. Toque no ícone do Vale o Vinho
3. O app deve abrir em **tela cheia** (sem barra do Safari)
4. Teste navegação, filtros e funcionalidades

**✨ Resultado:** App funciona como nativo!

---

## 🌐 Configurar Domínio valeovinho.com.br

### Passo 1: Adicionar Domínio na Vercel

1. Acesse https://vercel.com/dashboard
2. Clique no projeto "vale-o-vinho"
3. Vá em **Settings** → **Domains**
4. Clique em **"Add"**
5. Digite: `valeovinho.com.br`
6. Clique em **"Add"**

A Vercel vai mostrar os registros DNS necessários.

---

### Passo 2: Configurar DNS no Registro.br

Acesse o painel do Registro.br e configure:

#### Opção A: CNAME (Recomendado)

| Tipo | Nome | Valor |
|------|------|-------|
| CNAME | @ | `cname.vercel-dns.com` |
| CNAME | www | `cname.vercel-dns.com` |

#### Opção B: A Record (Alternativa)

| Tipo | Nome | Valor |
|------|------|-------|
| A | @ | `76.76.21.21` |
| A | www | `76.76.21.21` |

---

### Passo 3: Limpar Conflitos

**IMPORTANTE:** Remova estes registros se existirem:

- ❌ Registros A antigos apontando para outros IPs
- ❌ Registros CNAME antigos
- ❌ Registros AAAA (IPv6) conflitantes

---

### Passo 4: Aguardar Propagação

- ⏱️ **Tempo:** 5 minutos a 48 horas
- 🧪 **Testar:** Abra https://valeovinho.com.br em modo anônimo
- ✅ **Sucesso:** Site carrega normalmente

---

## 🔧 Troubleshooting

### Problema: 404 ao atualizar página

**Solução:** O `vercel.json` já está configurado. Se ainda der erro:

```bash
vercel --prod --force
```

### Problema: Erro de CORS

**Solução:** O backend já aceita qualquer origin. Se der erro:

1. Verifique se o backend está online: https://3000-iwieuotx1kwqk65r7a2v5-177d4db1.manusvm.computer/api/health
2. Se estiver offline, avise para reiniciar o backend

### Problema: Imagens não carregam

**Solução:** Verifique se as URLs das imagens no banco de dados estão corretas (devem ser URLs do CDN S3).

---

## 📊 Monitoramento

### Ver Logs de Deploy

```bash
vercel logs vale-o-vinho
```

### Ver Analytics

Acesse: https://vercel.com/dashboard → seu projeto → Analytics

---

## 🎯 Próximos Passos (Opcional)

### 1. Configurar Domínio Personalizado

Siga as instruções da seção "Configurar Domínio" acima.

### 2. Habilitar HTTPS Automático

A Vercel já faz isso automaticamente! ✅

### 3. Configurar Redirects

Se quiser redirecionar www para não-www (ou vice-versa), adicione no `vercel.json`:

```json
{
  "redirects": [
    {
      "source": "https://www.valeovinho.com.br/:path*",
      "destination": "https://valeovinho.com.br/:path*",
      "permanent": true
    }
  ]
}
```

### 4. Otimizar Performance

- Considere usar Cloudflare CDN na frente
- Ative compressão Brotli (já ativo na Vercel)
- Monitore Core Web Vitals no Vercel Analytics

---

## ✅ Checklist Final

- [ ] Deploy concluído com sucesso
- [ ] URL pública funcionando
- [ ] Navegação sem 404 em refresh
- [ ] Funcionalidades testadas (filtros, busca, detalhes)
- [ ] Login admin funcionando
- [ ] Upload de fotos testado no navegador
- [ ] PWA testado no iPhone
- [ ] Domínio configurado (opcional)
- [ ] DNS propagado (se configurou domínio)

---

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs: `vercel logs vale-o-vinho`
2. Verifique o status do backend: https://3000-iwieuotx1kwqk65r7a2v5-177d4db1.manusvm.computer/api/health
3. Entre em contato com o suporte da Vercel: https://vercel.com/support

---

**🎉 Parabéns! O Vale o Vinho está no ar!**
