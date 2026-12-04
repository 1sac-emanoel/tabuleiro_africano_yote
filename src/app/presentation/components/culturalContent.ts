export interface CulturalSection {
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  highlights: string[];
}

/**
 * Conteúdo histórico-cultural e matemático exibido no tutorial.
 
 */
export const YOTE_CULTURAL_CONTENT: CulturalSection[] = [
  {
    id: 'historia',
    title: 'Herança da África Ocidental',
    subtitle: 'Tradição viva em Senegal, Mali, Gâmbia e Burkina Faso',
    paragraphs: [
      'O Yoté é um tradicional jogo de tabuleiro estratégico da África Ocidental, historicamente desenhado diretamente na terra ou em pequenos buracos cavados na areia, utilizando sementes, conchas, pedrinhas ou pequenos gravetos como peças.',
      'Mais do que entretenimento, o Yoté funciona como uma ferramenta de socialização, transmissão oral de saberes e desenvolvimento de raciocínio tático acelerado.'
    ],
    highlights: [
      'Tabuleiro geométrico de 30 casas (matriz 5x6).',
      '24 peças no total (12 para cada jogador), iniciando fora do tabuleiro.'
    ]
  },
  {
    id: 'etnomatematica',
    title: 'Etnomatemática e Educação Antirracista',
    subtitle: 'Pensamento computacional e Leis Federais nº 10.639/03 e 11.645/08',
    paragraphs: [
      'Fundamentado nos estudos de Paulus Gerdes e Ubiratan D’Ambrosio, o Yoté evidencia como os povos africanos desenvolveram sistemas lógicos e matemáticos de alta abstração, rompendo com a visão eurocêntrica da ciência.',
      'Sua aplicação pedagógica exercita a geometria espacial (eixos ortogonais X e Y), árvores de decisão algorítmica e inteligência emocional diante de reviravoltas rápidas.'
    ],
    highlights: [
      'Movimentação estritamente ortogonal (horizontal e vertical).',
      'Captura não obrigatória: permite sacrifícios estratégicos e armadilhas.'
    ]
  },
  {
    id: 'regras',
    title: 'Regras Oficiais e a Captura Dupla',
    subtitle: 'Como jogar e vencer no Yoté',
    paragraphs: [
      'Sorteia-se quem começa. O tabuleiro inicia vazio e cada jogador tem 12 peças na mão.',
      'Na sua vez, faça uma ação: (1) colocar uma peça da mão em qualquer casa vazia; (2) mover uma peça uma casa na vertical ou horizontal; ou (3) saltar sobre uma peça adversária vizinha, caindo na casa vazia logo depois.',
      'Regra de ouro (captura dupla): depois de cada salto, retire também uma segunda peça adversária do tabuleiro, à sua escolha.',
      'Captura em cadeia: se a mesma peça puder saltar de novo, você pode continuar ou encerrar a vez.'
    ],
    highlights: [
      'Eliminação: vence quem capturar todas as 12 peças adversárias.',
      'Bloqueio: vence quem deixar o adversário sem nenhuma jogada. Se os dois estiverem bloqueados, vence quem tiver mais peças no tabuleiro.',
      'Empate: os dois com 3 peças ou menos e 20 jogadas seguidas sem captura.'
    ]
  }
];
