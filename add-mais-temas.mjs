import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
process.loadEnvFile('.env.local');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE variables in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const novosTemas = [
  {
    titulo: "Os limites éticos da Inteligência Artificial e seu impacto no mercado de trabalho",
    descricao: "Discuta como o avanço da IA afeta as profissões tradicionais e a necessidade de regulação ética e requalificação profissional no Brasil.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "A inteligência artificial tem potencial para automatizar até 300 milhões de empregos em tempo integral no mundo, segundo o Goldman Sachs. No Brasil, profissões baseadas em tarefas rotineiras correm risco iminente de substituição, levantando debates sobre a transição justa para os trabalhadores."
      },
      {
        titulo: "Texto II",
        conteudo: "Para além do desemprego estrutural, a IA traz dilemas éticos profundos, como o racismo algorítmico e a desinformação (deepfakes). Sem uma regulação estatal forte, a tecnologia pode aprofundar desigualdades em países em desenvolvimento."
      }
    ],
    dificuldade: "dificil"
  },
  {
    titulo: "Cidadania digital e a proteção de crianças e adolescentes contra a poluição informacional",
    descricao: "Aborde os riscos da hiperconectividade na infância, desde o cyberbullying até a exposição a conteúdos nocivos, e o papel da família e do Estado na educação digital.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "O Brasil é um dos países onde as crianças passam mais tempo na frente das telas. A chamada 'poluição informacional' expõe os menores a padrões inatingíveis, discursos de ódio e predadores virtuais, sem que haja uma alfabetização midiática adequada nas escolas."
      },
      {
        titulo: "Texto II",
        conteudo: "Segundo o Estatuto da Criança e do Adolescente (ECA), é dever da família, da comunidade e do poder público assegurar com absoluta prioridade a efetivação dos direitos referentes à vida e à dignidade. Esse dever agora se estende ao ambiente digital."
      }
    ],
    dificuldade: "media"
  },
  {
    titulo: "A adaptação urbana frente aos eventos climáticos extremos no Brasil",
    descricao: "Com as recentes tragédias ambientais, debata as falhas na infraestrutura das cidades brasileiras e as soluções necessárias para mitigar os efeitos do aquecimento global.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "As chuvas extremas no Rio Grande do Sul e as secas severas no Norte evidenciam que as mudanças climáticas não são uma ameaça futura, mas uma realidade presente. Cidades brasileiras carecem de infraestrutura resiliente, como sistemas de drenagem eficientes e planejamento urbano sustentável."
      },
      {
        titulo: "Texto II",
        conteudo: "O 'racismo ambiental' é uma realidade no Brasil: as populações mais afetadas por enchentes e deslizamentos são sempre as de menor renda, que habitam áreas de risco negligenciadas pelo poder público."
      }
    ],
    dificuldade: "dificil"
  },
  {
    titulo: "O processo de gentrificação e a exclusão habitacional nas metrópoles brasileiras",
    descricao: "Analise como a valorização de áreas urbanas empurra as populações de baixa renda para as periferias, agravando a desigualdade e a falta de acesso ao direito à cidade.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "A gentrificação ocorre quando bairros antigos ou degradados recebem investimentos pesados, valorizando o metro quadrado. Isso encarece o custo de vida local e obriga os antigos moradores, geralmente de classe baixa, a se mudarem para as extremidades da cidade."
      },
      {
        titulo: "Texto II",
        conteudo: "O direito à moradia é garantido pela Constituição Federal de 1988, mas o déficit habitacional no Brasil ultrapassa 5 milhões de domicílios. A especulação imobiliária transforma a moradia de direito básico em mercadoria de luxo."
      }
    ],
    dificuldade: "media"
  },
  {
    titulo: "Saúde mental da juventude e os impactos da hiperconectividade e do uso de telas",
    descricao: "Discuta como a dependência tecnológica e as redes sociais têm contribuído para o aumento dos casos de ansiedade e depressão entre os jovens.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "Estudos da Organização Mundial da Saúde (OMS) indicam um aumento alarmante de diagnósticos de ansiedade e depressão entre a Geração Z. O uso excessivo de redes sociais tem ligação direta com a comparação irreal e a síndrome do FOMO (Fear Of Missing Out - o medo de ficar de fora)."
      },
      {
        titulo: "Texto II",
        conteudo: "A constante necessidade de validação através de curtidas cria um ciclo viciante de dopamina. Especialistas alertam que a hiperconectividade reduz a capacidade de concentração, afetando o rendimento escolar e as relações interpessoais físicas."
      }
    ],
    dificuldade: "facil"
  },
  {
    titulo: "A pressão estética, a gordofobia e os perigos da medicalização do corpo no Brasil",
    descricao: "Aborde os impactos psicológicos e físicos da busca pelo corpo inatingível propagado pelas redes, o preconceito e o uso irresponsável de medicamentos estéticos.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "A disseminação de procedimentos estéticos invasivos e o uso desenfreado de 'canetas emagrecedoras' sem prescrição médica refletem uma sociedade doente pela busca da perfeição física padronizada nas redes sociais."
      },
      {
        titulo: "Texto II",
        conteudo: "A gordofobia, disfarçada de preocupação com a saúde, resulta em exclusão social, dificuldades no mercado de trabalho e falhas no atendimento médico para pessoas gordas, reduzindo todos os problemas de saúde ao fator peso."
      }
    ],
    dificuldade: "media"
  },
  {
    titulo: "A inclusão de pessoas neurodivergentes na sociedade e no mercado de trabalho brasileiro",
    descricao: "Analise as barreiras físicas, atitudinais e estruturais enfrentadas por pessoas com TEA, TDAH e outras condições neurodivergentes no Brasil.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "A neurodiversidade compreende que variações neurológicas como Autismo e TDAH são diferenças humanas naturais, não doenças a serem curadas. No entanto, o mercado de trabalho brasileiro ainda é hostil, exigindo adequações padronizadas que excluem profissionais brilhantes."
      },
      {
        titulo: "Texto II",
        conteudo: "A Lei Brasileira de Inclusão garante cotas e direitos, mas a falta de diagnóstico precoce na rede pública de saúde e o capacitismo enraizado na sociedade impedem que as pessoas neurodivergentes exerçam sua cidadania plenamente."
      }
    ],
    dificuldade: "media"
  },
  {
    titulo: "A persistência do trabalho análogo à escravidão no Brasil do século XXI",
    descricao: "Discuta as raízes históricas e econômicas que permitem a continuidade da exploração laboral extrema, e quais medidas o Estado deve adotar para erradicá-la.",
    textos_motivadores: [
      {
        titulo: "Texto I",
        conteudo: "Apesar de a Lei Áurea ter sido assinada em 1888, o Brasil resgata milhares de trabalhadores em condições análogas à escravidão todos os anos. Os setores de agropecuária, construção civil e confecção têxtil são os líderes em infrações."
      },
      {
        titulo: "Texto II",
        conteudo: "O trabalho análogo à escravidão moderno caracteriza-se por jornada exaustiva, condições degradantes de trabalho, restrição de locomoção ou servidão por dívida. Muitas vezes, as vítimas são pessoas vulneráveis atraídas por falsas promessas de emprego."
      }
    ],
    dificuldade: "media"
  }
];

async function seed() {
  console.log("Iniciando inserção de novos temas 2026...");
  
  for (const tema of novosTemas) {
    const descricaoCompleta = `${tema.descricao}\n\n[TEXTOS MOTIVADORES]\n\nTexto I: ${tema.textos_motivadores[0]?.conteudo || ''}\n\nTexto II: ${tema.textos_motivadores[1]?.conteudo || ''}`;

    const { data, error } = await supabase
      .from('temas_redacao')
      .insert({
        id: `tema_2026_extra_${Math.random().toString(36).substring(7)}`,
        titulo: tema.titulo,
        descricao: descricaoCompleta,
        ano: 2026,
        ativo: true
      });
      
    if (error) {
      console.error(`Erro ao inserir tema '${tema.titulo}':`, error.message);
    } else {
      console.log(`✅ Inserido: ${tema.titulo}`);
    }
  }
  
  console.log("Finalizado!");
}

seed();
