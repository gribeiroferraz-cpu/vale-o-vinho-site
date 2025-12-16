#!/usr/bin/env python3
"""
Script para importar vinhos da planilha Excel para o banco de dados do Vale o Vinho
"""
import pandas as pd
import mysql.connector
import os
import json
from datetime import datetime

# Configuração do banco de dados
DATABASE_URL = os.getenv('DATABASE_URL')

def parse_database_url(url):
    """Parse MySQL connection string"""
    # Format: mysql://user:password@host:port/database?params
    import re
    from urllib.parse import urlparse, parse_qs
    
    parsed = urlparse(url)
    
    # Extrair database name (remover parâmetros de query)
    database = parsed.path.lstrip('/')
    if '?' in database:
        database = database.split('?')[0]
    
    return {
        'user': parsed.username,
        'password': parsed.password,
        'host': parsed.hostname,
        'port': parsed.port,
        'database': database,
        'ssl_disabled': False
    }

def map_wine_style(tipo):
    """Mapeia tipo da planilha para estilo do banco"""
    mapping = {
        'Tinto': 'tinto',
        'Branco': 'branco',
        'Rosé': 'rose',
        'Espumante': 'espumante'
    }
    return mapping.get(tipo, 'tinto')

def import_wines(excel_file):
    """Importa vinhos da planilha Excel"""
    # Ler planilha
    print(f"Lendo planilha: {excel_file}")
    df = pd.read_excel(excel_file, sheet_name='Scorecard Vinhos')
    
    # Conectar ao banco
    print("Conectando ao banco de dados...")
    db_config = parse_database_url(DATABASE_URL)
    conn = mysql.connector.connect(**db_config)
    cursor = conn.cursor()
    
    imported_count = 0
    skipped_count = 0
    
    for index, row in df.iterrows():
        try:
            # Pular linhas sem nome ou sem nota final
            if pd.isna(row['Nome do Vinho']) or pd.isna(row['NOTA FINAL (0-100)']):
                print(f"Linha {index + 2}: Pulando (sem nome ou nota final)")
                skipped_count += 1
                continue
            
            # Extrair dados básicos
            name = str(row['Nome do Vinho']).strip()
            producer = str(row['Produtor']).strip() if not pd.isna(row['Produtor']) else ''
            vintage = int(row['Safra']) if not pd.isna(row['Safra']) else None
            country = str(row['País']).strip() if not pd.isna(row['País']) else 'Brasil'
            region = str(row['Região']).strip() if not pd.isna(row['Região']) else None
            grapes = str(row['Uva(s)']).strip() if not pd.isna(row['Uva(s)']) else None
            style = map_wine_style(row['Tipo']) if not pd.isna(row['Tipo']) else 'tinto'
            reference_price = str(row['Preço (R$)']).strip() if not pd.isna(row['Preço (R$)']) else None
            
            # Extrair subcritérios
            subcriteria = {
                'appearance': {
                    'clarity': float(row['Limpidez (0-2)']) if not pd.isna(row['Limpidez (0-2)']) else 0,
                    'color': float(row['Cor (0-2)']) if not pd.isna(row['Cor (0-2)']) else 0,
                    'visualAspect': float(row['Aspecto Geral (0-1)']) if not pd.isna(row['Aspecto Geral (0-1)']) else 0
                },
                'aromas': {
                    'intensity': float(row['Intensidade Aromática (0-8)']) if not pd.isna(row['Intensidade Aromática (0-8)']) else 0,
                    'complexity': float(row['Complexidade Aromática (0-10)']) if not pd.isna(row['Complexidade Aromática (0-10)']) else 0,
                    'quality': float(row['Qualidade Aromas (0-7)']) if not pd.isna(row['Qualidade Aromas (0-7)']) else 0
                },
                'palate': {
                    'attack': float(row['Ataque/Equilíbrio (0-8)']) if not pd.isna(row['Ataque/Equilíbrio (0-8)']) else 0,
                    'structure': float(row['Estrutura (0-12)']) if not pd.isna(row['Estrutura (0-12)']) else 0,
                    'intensity': float(row['Intensidade Sabores (0-10)']) if not pd.isna(row['Intensidade Sabores (0-10)']) else 0,
                    'persistence': float(row['Persistência (0-10)']) if not pd.isna(row['Persistência (0-10)']) else 0
                },
                'harmony': {
                    'balance': float(row['Equilíbrio Geral (0-8)']) if not pd.isna(row['Equilíbrio Geral (0-8)']) else 0,
                    'elegance': float(row['Elegância/Textura (0-6)']) if not pd.isna(row['Elegância/Textura (0-6)']) else 0,
                    'integration': float(row['Integração (0-6)']) if not pd.isna(row['Integração (0-6)']) else 0
                },
                'potential': {
                    'typicity': float(row['Tipicidade (0-5)']) if not pd.isna(row['Tipicidade (0-5)']) else 0,
                    'agingPotential': float(row['Potencial Guarda (0-5)']) if not pd.isna(row['Potencial Guarda (0-5)']) else 0
                }
            }
            
            final_score = int(row['NOTA FINAL (0-100)'])
            cost_benefit = int(row['Custo-Benefício (1-5)']) if not pd.isna(row['Custo-Benefício (1-5)']) else 3
            short_comment = str(row['Por que vale a pena (resumo curto)']).strip() if not pd.isna(row['Por que vale a pena (resumo curto)']) else None
            
            # Determinar se é melhor compra (nota >= 85 e custo-benefício >= 4)
            is_best_buy = final_score >= 85 and cost_benefit >= 4
            
            # Inserir no banco
            query = """
            INSERT INTO wines (
                name, producer, vintage, country, region, grapes, style,
                referencePrice, subcriteria, finalScore, costBenefit,
                shortComment, isBestBuy, createdAt, updatedAt
            ) VALUES (
                %s, %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, NOW(), NOW()
            )
            """
            
            values = (
                name, producer, vintage, country, region, grapes, style,
                reference_price, json.dumps(subcriteria), final_score, cost_benefit,
                short_comment, is_best_buy
            )
            
            cursor.execute(query, values)
            imported_count += 1
            print(f"✓ Linha {index + 2}: {name} ({final_score} pontos)")
            
        except Exception as e:
            print(f"✗ Erro na linha {index + 2}: {str(e)}")
            skipped_count += 1
            continue
    
    # Commit e fechar
    conn.commit()
    cursor.close()
    conn.close()
    
    print(f"\n{'='*80}")
    print(f"Importação concluída!")
    print(f"Vinhos importados: {imported_count}")
    print(f"Linhas puladas: {skipped_count}")
    print(f"{'='*80}\n")

if __name__ == '__main__':
    excel_file = '/home/ubuntu/upload/Scorecard_Vale_o_Vinho.xlsx'
    import_wines(excel_file)
