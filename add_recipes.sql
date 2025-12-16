-- Buscar IDs dos vinhos primeiro
SELECT id, name FROM wines WHERE 
  name LIKE '%Góes Concreto%' OR
  name LIKE '%Valparaiso%' OR
  name LIKE '%Cata Terroirs%' OR
  name LIKE '%Vinha Solo%' OR
  name LIKE '%Ramon Bilbao%Reserva%' OR
  name LIKE '%Ramon Bilbao%Crianza%' OR
  name LIKE '%Heiderer Mayer%' OR
  name LIKE '%Bebber%'
ORDER BY name;

-- Receita 1: Risoto de Cogumelos Silvestres
INSERT INTO recipes (
  name, description, ingredients, steps, prepTime, cookTime, difficulty, servings,
  category, mainIngredient, imageUrl, tips, pairingComment, createdAt, updatedAt
) VALUES (
  'Risoto de Cogumelos Silvestres',
  'Risoto cremoso de cogumelos silvestres, com perfil terroso e elegante, ideal para harmonização com tintos de médio corpo.',
  JSON_ARRAY(
    '300g de arroz arbório',
    '30g de cogumelos secos (funghi porcini ou mix silvestre)',
    '1 cebola picada',
    '1 dente de alho picado',
    '100ml de vinho tinto',
    '1 litro de caldo de legumes',
    '50g de manteiga',
    '50g de queijo parmesão ralado',
    'Azeite de oliva',
    'Sal e pimenta-do-reino'
  ),
  JSON_ARRAY(
    'Hidrate os cogumelos em água morna por 30 minutos e reserve a água.',
    'Refogue a cebola e o alho no azeite até ficarem translúcidos.',
    'Adicione o arroz e mexa por 2 minutos.',
    'Acrescente o vinho e deixe evaporar.',
    'Incorpore os cogumelos picados e vá adicionando o caldo quente aos poucos, mexendo sempre.',
    'Cozinhe até o arroz ficar al dente e cremoso.',
    'Finalize com manteiga, parmesão, sal e pimenta.'
  ),
  15, 30, 'medio', 4,
  'Massas', 'Cogumelos', NULL,
  'Utilize cogumelos secos para maior intensidade aromática e profundidade de sabor.',
  'Os aromas terrosos dos cogumelos dialogam com a elegância e a acidez dos tintos, enquanto a textura cremosa do risoto equilibra taninos suaves e médios.',
  NOW(), NOW()
);

-- Receita 2: Magret de Pato com Redução de Vinho Tinto
INSERT INTO recipes (
  name, description, ingredients, steps, prepTime, cookTime, difficulty, servings,
  category, mainIngredient, imageUrl, tips, pairingComment, createdAt, updatedAt
) VALUES (
  'Magret de Pato com Redução de Vinho Tinto',
  'Prato intenso e sofisticado, com equilíbrio entre gordura e acidez, ideal para tintos estruturados e com passagem por madeira.',
  JSON_ARRAY(
    '2 peitos de pato',
    '200ml de vinho tinto',
    '1 colher de sopa de mel',
    '1 colher de sopa de vinagre balsâmico',
    'Sal e pimenta-do-reino'
  ),
  JSON_ARRAY(
    'Faça cortes superficiais na pele do pato.',
    'Tempere com sal e pimenta.',
    'Sele o pato em frigideira fria, começando pela pele, até dourar e liberar gordura.',
    'Vire e finalize o cozimento.',
    'Retire o pato e reserve.',
    'Na mesma frigideira, adicione o vinho, o mel e o balsâmico.',
    'Reduza até formar um molho encorpado.',
    'Sirva o pato fatiado com a redução.'
  ),
  15, 25, 'medio', 2,
  'Carnes', 'Pato', NULL,
  'A redução pode ser aromatizada com tomilho ou zimbro.',
  'A acidez do vinho equilibra a gordura do pato, enquanto a estrutura, a madeira e a complexidade acompanham a intensidade do prato.',
  NOW(), NOW()
);

-- Receita 3: Filé de Peixe Branco com Manteiga de Ervas
INSERT INTO recipes (
  name, description, ingredients, steps, prepTime, cookTime, difficulty, servings,
  category, mainIngredient, imageUrl, tips, pairingComment, createdAt, updatedAt
) VALUES (
  'Filé de Peixe Branco com Manteiga de Ervas',
  'Prato leve, fresco e aromático, ideal para brancos vibrantes e de boa acidez.',
  JSON_ARRAY(
    '2 filés de peixe branco',
    '50g de manteiga',
    'Ervas frescas (salsa, dill ou cebolinha)',
    'Suco de ½ limão',
    'Sal e pimenta-do-reino'
  ),
  JSON_ARRAY(
    'Tempere o peixe com sal, pimenta e limão.',
    'Grelhe em frigideira quente até dourar.',
    'Derreta a manteiga em fogo baixo e adicione as ervas.',
    'Regue o peixe com a manteiga aromatizada antes de servir.'
  ),
  10, 15, 'facil', 2,
  'Peixes', 'Peixe Branco', NULL,
  'Sirva com legumes grelhados ou purê leve.',
  'A acidez elevada e o frescor do vinho realçam o sabor delicado do peixe.',
  NOW(), NOW()
);

-- Receita 4: Carpaccio de Carne com Parmesão
INSERT INTO recipes (
  name, description, ingredients, steps, prepTime, cookTime, difficulty, servings,
  category, mainIngredient, imageUrl, tips, pairingComment, createdAt, updatedAt
) VALUES (
  'Carpaccio de Carne com Parmesão',
  'Entrada clássica, fresca e elegante, ideal para tintos leves e de boa acidez.',
  JSON_ARRAY(
    '200g de filé mignon',
    'Lascas de parmesão',
    'Rúcula',
    'Azeite de oliva',
    'Suco de limão',
    'Sal e pimenta-do-reino'
  ),
  JSON_ARRAY(
    'Corte a carne em fatias bem finas.',
    'Disponha no prato e tempere com sal, pimenta e limão.',
    'Finalize com azeite, rúcula e lascas de parmesão.'
  ),
  15, 0, 'facil', 2,
  'Carnes', 'Carne Bovina', NULL,
  'Sirva bem frio para maior frescor.',
  'A delicadeza da carne crua pede vinhos elegantes, com acidez presente e taninos finos, que preservam frescor e equilíbrio.',
  NOW(), NOW()
);

-- Receita 5: Tábua de Frios e Queijos
INSERT INTO recipes (
  name, description, ingredients, steps, prepTime, cookTime, difficulty, servings,
  category, mainIngredient, imageUrl, tips, pairingComment, createdAt, updatedAt
) VALUES (
  'Tábua de Frios e Queijos',
  'Tábua versátil e equilibrada, perfeita para harmonizar com espumantes.',
  JSON_ARRAY(
    'Queijos variados',
    'Presunto cru',
    'Salame artesanal',
    'Castanhas',
    'Frutas frescas'
  ),
  JSON_ARRAY(
    'Disponha os ingredientes de forma harmoniosa na tábua.',
    'Sirva em temperatura ambiente.'
  ),
  15, 0, 'facil', 4,
  'Queijos', 'Queijos', NULL,
  'Inclua frutas frescas ou cítricas para equilibrar gordura e sal.',
  'A acidez e as borbulhas do espumante limpam o paladar e equilibram a gordura e o sal dos frios e queijos.',
  NOW(), NOW()
);
