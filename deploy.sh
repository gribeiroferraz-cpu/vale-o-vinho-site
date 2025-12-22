#!/bin/bash

# Script de Deploy do Vale o Vinho na Vercel
# Uso: ./deploy.sh

set -e

echo "🚀 Iniciando deploy do Vale o Vinho..."
echo ""

# Verificar se está no diretório correto
if [ ! -f "vercel.json" ]; then
    echo "❌ Erro: vercel.json não encontrado. Execute este script na raiz do projeto."
    exit 1
fi

# Verificar se Vercel CLI está instalado
if ! command -v vercel &> /dev/null; then
    echo "📦 Instalando Vercel CLI..."
    npm install -g vercel
fi

echo "✅ Vercel CLI instalado"
echo ""

# Verificar se o build existe
if [ ! -d "dist" ]; then
    echo "📦 Pasta dist/ não encontrada. Fazendo build..."
    EXPO_PUBLIC_API_BASE_URL="https://3000-iwieuotx1kwqk65r7a2v5-177d4db1.manusvm.computer" pnpm exec expo export --platform web --clear
fi

echo "✅ Build pronto"
echo ""

# Deploy
echo "🚀 Fazendo deploy na Vercel..."
echo ""
echo "⚠️  IMPORTANTE: Quando o CLI perguntar, responda:"
echo "   - Set up and deploy? → Y"
echo "   - Link to existing project? → N"
echo "   - Project name? → vale-o-vinho"
echo "   - Directory? → . (Enter)"
echo "   - Override settings? → Y"
echo "   - Build Command? → pnpm exec expo export --platform web"
echo "   - Output Directory? → dist"
echo "   - Development Command? → (Enter - deixe vazio)"
echo ""
read -p "Pressione Enter para continuar..."

vercel --prod

echo ""
echo "✅ Deploy concluído!"
echo ""
echo "📋 Próximos passos:"
echo "   1. Teste a URL fornecida acima"
echo "   2. Verifique se as funcionalidades funcionam"
echo "   3. Teste PWA no iPhone (Safari → Compartilhar → Adicionar à Tela de Início)"
echo "   4. Configure o domínio valeovinho.com.br (veja GUIA_DEPLOY_VERCEL.md)"
echo ""
