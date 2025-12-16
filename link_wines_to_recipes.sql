-- Vincular vinhos às receitas na tabela recipeWines
-- Baseado nos nomes fornecidos pelo usuário

-- Risoto de Cogumelos Silvestres (última receita = ID maior)
-- Vinhos: Góes Concreto, Valparaiso Naturo Nebbiolo, Cata Terroirs Pinot Noir

-- Magret de Pato
-- Vinhos: Vinha Solo, Ramon Bilbao Reserva

-- Filé de Peixe Branco
-- Vinhos: Heiderer Mayer

-- Carpaccio de Carne
-- Vinhos: Cata Terroirs, Ramon Bilbao Crianza

-- Tábua de Frios
-- Vinhos: Bebber

-- Vamos usar uma abordagem que busca os IDs dinamicamente

-- Risoto de Cogumelos (assumindo recipeId 5 baseado na ordem de inserção)
INSERT INTO recipeWines (recipeId, wineId, createdAt)
SELECT 
  (SELECT id FROM recipes WHERE name = 'Risoto de Cogumelos Silvestres'),
  id,
  NOW()
FROM wines 
WHERE name LIKE '%Góes Concreto%' 
   OR name LIKE '%Valparaiso%Naturo%'
   OR name LIKE '%Cata Terroirs%';

-- Magret de Pato
INSERT INTO recipeWines (recipeId, wineId, createdAt)
SELECT 
  (SELECT id FROM recipes WHERE name = 'Magret de Pato com Redução de Vinho Tinto'),
  id,
  NOW()
FROM wines 
WHERE name LIKE '%Vinha Solo%' 
   OR (name LIKE '%Bilbao%' AND name LIKE '%Reserva%');

-- Filé de Peixe Branco
INSERT INTO recipeWines (recipeId, wineId, createdAt)
SELECT 
  (SELECT id FROM recipes WHERE name = 'Filé de Peixe Branco com Manteiga de Ervas'),
  id,
  NOW()
FROM wines 
WHERE name LIKE '%Heiderer%';

-- Carpaccio de Carne
INSERT INTO recipeWines (recipeId, wineId, createdAt)
SELECT 
  (SELECT id FROM recipes WHERE name = 'Carpaccio de Carne com Parmesão'),
  id,
  NOW()
FROM wines 
WHERE name LIKE '%Cata Terroirs%' 
   OR (name LIKE '%Bilbao%' AND name LIKE '%Crianza%');

-- Tábua de Frios
INSERT INTO recipeWines (recipeId, wineId, createdAt)
SELECT 
  (SELECT id FROM recipes WHERE name = 'Tábua de Frios e Queijos'),
  id,
  NOW()
FROM wines 
WHERE name LIKE '%Bebber%';
