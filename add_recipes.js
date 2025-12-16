// Script para cadastrar receitas no banco de dados
const recipes = [
  {
    name: 'Risoto de Cogumelos Silvestres',
    description: 'Risoto cremoso de cogumelos silvestres, com perfil terroso e elegante, ideal para harmonização com tintos de médio corpo.',
    ingredients: [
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
    ],
    steps: [
      'Hidrate os cogumelos em água morna por 30 minutos e reserve a água.',
      'Refogue a cebola e o alho no azeite até ficarem translúcidos.',
      'Adicione o arroz e mexa por 2 minutos.',
      'Acrescente o vinho e deixe evaporar.',
      'Incorpore os cogumelos picados e vá adicionando o caldo quente aos poucos, mexendo sempre.',
      'Cozinhe até o arroz ficar al dente e cremoso.',
      'Finalize com manteiga, parmesão, sal e pimenta.'
    ],
    prepTime: 15,
    cookTime: 30,
    difficulty: 'medio',
    servings: 4,
    category: 'Massas',
    mainIngredient: 'Cogumelos',
    tips: 'Utilize cogumelos secos para maior intensidade aromática e profundidade de sabor.',
    pairingComment: 'Os aromas terrosos dos cogumelos dialogam com a elegância e a acidez dos tintos, enquanto a textura cremosa do risoto equilibra taninos suaves e médios.',
    wineNames: ['Góes Concreto', 'Valparaiso', 'Cata Terroirs']
  },
  {
    name: 'Magret de Pato com Redução de Vinho Tinto',
    description: 'Prato intenso e sofisticado, com equilíbrio entre gordura e acidez, ideal para tintos estruturados e com passagem por madeira.',
    ingredients: [
      '2 peitos de pato',
      '200ml de vinho tinto',
      '1 colher de sopa de mel',
      '1 colher de sopa de vinagre balsâmico',
      'Sal e pimenta-do-reino'
    ],
    steps: [
      'Faça cortes superficiais na pele do pato.',
      'Tempere com sal e pimenta.',
      'Sele o pato em frigideira fria, começando pela pele, até dourar e liberar gordura.',
      'Vire e finalize o cozimento.',
      'Retire o pato e reserve.',
      'Na mesma frigideira, adicione o vinho, o mel e o balsâmico.',
      'Reduza até formar um molho encorpado.',
      'Sirva o pato fatiado com a redução.'
    ],
    prepTime: 15,
    cookTime: 25,
    difficulty: 'medio',
    servings: 2,
    category: 'Carnes',
    mainIngredient: 'Pato',
    tips: 'A redução pode ser aromatizada com tomilho ou zimbro.',
    pairingComment: 'A acidez do vinho equilibra a gordura do pato, enquanto a estrutura, a madeira e a complexidade acompanham a intensidade do prato.',
    wineNames: ['Vinha Solo', 'Ramon Bilbao Reserva']
  },
  {
    name: 'Filé de Peixe Branco com Manteiga de Ervas',
    description: 'Prato leve, fresco e aromático, ideal para brancos vibrantes e de boa acidez.',
    ingredients: [
      '2 filés de peixe branco',
      '50g de manteiga',
      'Ervas frescas (salsa, dill ou cebolinha)',
      'Suco de ½ limão',
      'Sal e pimenta-do-reino'
    ],
    steps: [
      'Tempere o peixe com sal, pimenta e limão.',
      'Grelhe em frigideira quente até dourar.',
      'Derreta a manteiga em fogo baixo e adicione as ervas.',
      'Regue o peixe com a manteiga aromatizada antes de servir.'
    ],
    prepTime: 10,
    cookTime: 15,
    difficulty: 'facil',
    servings: 2,
    category: 'Peixes',
    mainIngredient: 'Peixe Branco',
    tips: 'Sirva com legumes grelhados ou purê leve.',
    pairingComment: 'A acidez elevada e o frescor do vinho realçam o sabor delicado do peixe.',
    wineNames: ['Heiderer Mayer']
  },
  {
    name: 'Carpaccio de Carne com Parmesão',
    description: 'Entrada clássica, fresca e elegante, ideal para tintos leves e de boa acidez.',
    ingredients: [
      '200g de filé mignon',
      'Lascas de parmesão',
      'Rúcula',
      'Azeite de oliva',
      'Suco de limão',
      'Sal e pimenta-do-reino'
    ],
    steps: [
      'Corte a carne em fatias bem finas.',
      'Disponha no prato e tempere com sal, pimenta e limão.',
      'Finalize com azeite, rúcula e lascas de parmesão.'
    ],
    prepTime: 15,
    cookTime: 0,
    difficulty: 'facil',
    servings: 2,
    category: 'Carnes',
    mainIngredient: 'Carne Bovina',
    tips: 'Sirva bem frio para maior frescor.',
    pairingComment: 'A delicadeza da carne crua pede vinhos elegantes, com acidez presente e taninos finos, que preservam frescor e equilíbrio.',
    wineNames: ['Cata Terroirs', 'Ramon Bilbao Crianza']
  },
  {
    name: 'Tábua de Frios e Queijos',
    description: 'Tábua versátil e equilibrada, perfeita para harmonizar com espumantes.',
    ingredients: [
      'Queijos variados',
      'Presunto cru',
      'Salame artesanal',
      'Castanhas',
      'Frutas frescas'
    ],
    steps: [
      'Disponha os ingredientes de forma harmoniosa na tábua.',
      'Sirva em temperatura ambiente.'
    ],
    prepTime: 15,
    cookTime: 0,
    difficulty: 'facil',
    servings: 4,
    category: 'Queijos',
    mainIngredient: 'Queijos',
    tips: 'Inclua frutas frescas ou cítricas para equilibrar gordura e sal.',
    pairingComment: 'A acidez e as borbulhas do espumante limpam o paladar e equilibram a gordura e o sal dos frios e queijos.',
    wineNames: ['Bebber']
  }
];

console.log('Receitas preparadas para cadastro:');
console.log(JSON.stringify(recipes, null, 2));
