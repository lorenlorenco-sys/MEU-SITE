/* ──────────────────────────────────────────────────────────────────────────
   MENTORIA MULHER INTEIRA — página de vendas (vendida por turmas)

   Rota: /mentoriamulherinteira

   Identidade visual tirada do card dos oito encontros e da capa do Caderno de
   Travessia: verde profundo, terracota, dourado envelhecido e papel antigo.
   Tipografia Cormorant Garamond (títulos) + Inter (corpo) — ambas já
   self-hosted em src/fonts.ts, então esta página não baixa fonte extra.

   SEO on-page
   • Palavra-chave principal: "mentoria para mulheres" (title, description,
     subtítulo do hero, primeira resposta do FAQ e schema — sem repetição).
   • Um único H1 (nome da mentoria + promessa). Seções em H2; cards, encontros,
     entregáveis e perguntas em H3.
   • JSON-LD de Course + FAQPage gerados a partir dos mesmos dados exibidos.

   Imagens: servidas de /public com nome estável (sem hash) para poderem ser
   pré-carregadas via <link rel="preload"> no index.html antes do JS executar.
   ────────────────────────────────────────────────────────────────────── */
import { useEffect, useRef, useState } from "react";
import SEOHead from "@/components/SEOHead";
import { gtagSendEvent, WA_GERAL } from "@/lib/gtag";

const IMG = {
  hero:        "/images/mentoria-mulher-inteira-hero.webp",
  heroMobile:  "/images/mentoria-mulher-inteira-hero-mobile.webp",
  capa:        "/images/caderno-travessia-capa.webp",
  capaMobile:  "/images/caderno-travessia-capa-mobile.webp",
  selo:        "/images/mentoria-selo-mobile.webp",
  loren:       "/images/loren-mentoria.webp",
  lorenMobile: "/images/loren-mentoria-mobile.webp",
};

/* Turma em venda. Para abrir a próxima, troque só este número. */
const TURMA = 2;

const CTA_URL = WA_GERAL;
const BASE_URL = "https://www.lorenlorenco.com.br";
const PATH = "/mentoriamulherinteira";

const SEO = {
  // 55 caracteres
  title: "Mentoria para Mulheres | Mulher Inteira · Loren Lorenço",
  description:
    "Mentoria para mulheres: 2 meses e 8 encontros on-line ao vivo para compreender sua história, reconhecer padrões emocionais e se reconectar com quem você é.",
};

/* ── Paleta — card dos oito encontros + capa do Caderno ─────────────────── */
const C = {
  paper:     "hsl(40 42% 90%)",   // papel antigo (fundo principal)
  paperDeep: "hsl(37 34% 84%)",   // papel mais fechado (seção alternada)
  forest:    "hsl(163 45% 16%)",  // verde profundo
  forestDk:  "hsl(163 50% 10%)",  // verde mais escuro
  sage:      "hsl(163 18% 28%)",  // texto corrido sobre papel
  terracota: "hsl(18 56% 44%)",   // terracota (destaques em texto)
  terraBtn:  "hsl(16 58% 37%)",   // terracota fechado — botão (contraste 6:1 com creme)
  gold:      "hsl(36 48% 38%)",   // dourado envelhecido (sobre papel)
  goldSoft:  "hsl(38 46% 72%)",   // dourado envelhecido (sobre verde)
  border:    "hsl(36 26% 72%)",
  cream:     "hsl(41 48% 95%)",
};

const serif = "'Cormorant Garamond', Georgia, serif";
const sans  = "Inter, system-ui, sans-serif";

/* Textura de papel: ruído SVG leve (≈400 bytes, sem requisição extra). */
const PAPER_TEXTURE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .32 0 0 0 0 .18 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const paperBg = (deep = false): React.CSSProperties => ({
  backgroundColor: deep ? C.paperDeep : C.paper,
  backgroundImage: PAPER_TEXTURE,
});

/* ══════════════════════════════════════════════════════════════════════════ */
/*  ELEMENTOS VISUAIS                                                         */
/* ══════════════════════════════════════════════════════════════════════════ */

/* Fio dourado com fases da lua — o mesmo motivo do card e da capa. */
const Fio = ({ light = false, center = false }: { light?: boolean; center?: boolean }) => {
  const c = light ? C.goldSoft : C.gold;
  return (
    <svg
      aria-hidden="true"
      width="132" height="16" viewBox="0 0 132 16" fill="none"
      className={`block mb-5 ${center ? "mx-auto" : ""}`}
    >
      <path d="M0 8h44M88 8h44" stroke={c} strokeWidth="1" />
      <circle cx="52" cy="8" r="2" fill={c} />
      <path d="M67 3a5 5 0 1 0 0 10a6.5 6.5 0 0 1 0-10z" fill={c} />
      <circle cx="80" cy="8" r="2" fill={c} />
    </svg>
  );
};

/* Ramo de folhas — usado com parcimônia, nos cantos de algumas seções. */
const Ramo = ({ className = "", color = C.gold }: { className?: string; color?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 120 160" fill="none" className={`pointer-events-none absolute ${className}`}>
    <path d="M60 158C58 110 64 60 98 6" stroke={color} strokeWidth="1.2" />
    {[
      [62, 128, -1], [64, 104, 1], [68, 82, -1], [74, 60, 1], [82, 40, -1], [90, 22, 1],
    ].map(([x, y, s], i) => (
      <path
        key={i}
        d={`M${x} ${y}c${s * 16} -4 ${s * 26} -14 ${s * 30} -28c${-s * 16} 2 ${-s * 27} 12 ${-s * 30} 28z`}
        fill={color}
        opacity={0.55}
      />
    ))}
  </svg>
);

/* Ícones dos encontros — traço fino, na linguagem do card oficial. */
const ICONES: Record<string, React.ReactNode> = {
  espelho: <><ellipse cx="12" cy="9" rx="5" ry="6.5" /><path d="M12 15.5V21M9.5 21h5" /></>,
  broto:   <><path d="M12 21v-9" /><path d="M12 12C12 9 10 7 6 7c0 3 2 5 6 5z" /><path d="M12 10c0-3 2-5.5 6-5.5 0 3.2-2.2 5.5-6 5.5z" /></>,
  raiz:    <><circle cx="12" cy="7" r="4" /><path d="M12 11v6M12 17l-4 4M12 17l4 4M12 17v4" /></>,
  escudo:  <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />,
  lacos:   <><circle cx="9.5" cy="12" r="4.5" /><circle cx="14.5" cy="12" r="4.5" /></>,
  sol:     <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  lua:     <path d="M15 3.5a8.5 8.5 0 1 0 5.5 14A7 7 0 0 1 15 3.5z" />,
  espiral: <path d="M12 12.5a1.5 1.5 0 1 1 1.5-1.5 3 3 0 0 1-3 3 4.5 4.5 0 0 1-4.5-4.5A6 6 0 0 1 12 3.5a7.5 7.5 0 0 1 7.5 7.5 9 9 0 0 1-9 9" />,
};

const Icone = ({ nome }: { nome: string }) => (
  <svg
    aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke={C.gold} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
  >
    {ICONES[nome]}
  </svg>
);

const Eyebrow = ({ children, light = false, center = false }: {
  children: React.ReactNode; light?: boolean; center?: boolean;
}) => (
  <p
    className={`text-[11px] tracking-[0.28em] uppercase mb-3 ${center ? "text-center" : ""}`}
    style={{ fontFamily: sans, fontWeight: 500, color: light ? C.goldSoft : C.gold }}
  >
    {children}
  </p>
);

/* Botão: alto contraste, caixa baixa, 16px — legível no mobile. */
const Cta = ({ label, className = "" }: { label: string; className?: string }) => (
  <a
    href={CTA_URL}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => { e.preventDefault(); gtagSendEvent(CTA_URL); }}
    className={`inline-flex items-center justify-center gap-3 min-h-[56px] px-7 sm:px-10 py-4 rounded-sm text-base leading-tight transition-all duration-200 hover:brightness-110 hover:shadow-xl active:scale-[0.99] ${className}`}
    style={{
      backgroundColor: C.terraBtn,
      color: C.cream,
      fontFamily: sans,
      fontWeight: 600,
      letterSpacing: "0.01em",
      boxShadow: `inset 0 0 0 1px ${C.goldSoft}55`,
    }}
  >
    {label}
    <span aria-hidden="true">→</span>
  </a>
);

const Oferta = ({ light = false, center = false }: { light?: boolean; center?: boolean }) => (
  <p
    className={`text-[13px] leading-relaxed ${center ? "text-center" : ""}`}
    style={{ fontFamily: sans, color: light ? "rgba(241,233,214,0.72)" : C.sage }}
  >
    Turma {TURMA} · R$ 697 à vista ou 4x de R$ 174,25 sem juros
  </p>
);

const Dot = ({ light = false }: { light?: boolean }) => (
  <span
    aria-hidden="true"
    style={{
      width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 10,
      backgroundColor: light ? C.goldSoft : C.terracota,
    }}
  />
);

/* Frase de destaque em serifada, com fio terracota à esquerda. */
const Destaque = ({ children, light = false, center = false }: {
  children: React.ReactNode; light?: boolean; center?: boolean;
}) => (
  <p
    className={`text-[1.45rem] md:text-3xl leading-snug ${center ? "text-center mx-auto" : "pl-5"} max-w-2xl`}
    style={{
      fontFamily: serif,
      fontWeight: 400,
      color: light ? C.cream : C.forest,
      ...(center ? {} : { borderLeft: `2px solid ${C.terracota}` }),
    }}
  >
    {children}
  </p>
);

const H2 = ({ children, light = false, center = false, className = "" }: {
  children: React.ReactNode; light?: boolean; center?: boolean; className?: string;
}) => (
  <h2
    className={`text-[2rem] md:text-[2.6rem] leading-[1.1] tracking-tight mb-6 ${center ? "text-center mx-auto" : ""} ${className}`}
    style={{ fontFamily: serif, fontWeight: 500, color: light ? C.cream : C.forest }}
  >
    {children}
  </h2>
);

const Txt = ({ children, light = false, className = "" }: {
  children: React.ReactNode; light?: boolean; className?: string;
}) => (
  <p
    className={`text-base md:text-[17px] leading-relaxed ${className}`}
    style={{ fontFamily: sans, color: light ? "rgba(241,233,214,0.86)" : C.sage }}
  >
    {children}
  </p>
);

/* ══════════════════════════════════════════════════════════════════════════ */
/*  CONTEÚDO                                                                  */
/* ══════════════════════════════════════════════════════════════════════════ */

const MOMENTOS = [
  {
    t: "Você está vivendo uma dor emocional",
    d: [
      "Talvez esteja enfrentando conflitos nos relacionamentos, sentimentos de rejeição, medo de abandono, dependência emocional ou situações que continuam se repetindo.",
      "Você percebe que algo precisa mudar, mas ainda não compreende por que certas experiências se repetem ou por onde começar.",
    ],
  },
  {
    t: "Sua vida funciona, mas você sente que está ficando para trás",
    d: [
      "Você trabalha, cuida, resolve, organiza e atende às necessidades de todos.",
      "Por fora, parece que está tudo bem.",
      "Mas, por dentro, existe a sensação de estar distante de si mesma.",
      "Você se acostumou tanto a cumprir funções que já não sabe ao certo o que deseja, do que precisa ou quem é quando não está cuidando de alguma coisa.",
    ],
  },
  {
    t: "Você chegou a um ponto de virada",
    d: [
      "Talvez esteja atravessando um término, uma mudança profissional, uma nova fase da maternidade, um recomeço ou simplesmente um momento em que as antigas respostas já não fazem sentido.",
      "Você não quer continuar levando os mesmos medos, culpas e padrões para os próximos capítulos da sua vida.",
    ],
  },
];

const APRENDEU = [
  "A ser forte quando precisava de acolhimento.",
  "A cuidar quando também precisava ser cuidada.",
  "A compreender os outros antes mesmo de aprender a reconhecer suas próprias necessidades.",
];

const MULHERES = [
  "A mulher que controla tudo talvez tenha aprendido que não podia confiar.",
  "A mulher que agrada talvez tenha aprendido que desagradar colocava seus vínculos em risco.",
  "A mulher que sustenta todos talvez tenha encontrado na responsabilidade uma maneira de se sentir necessária.",
];

const PODE = [
  "Pode amar e estabelecer limites.",
  "Pode cuidar de outras pessoas sem se abandonar.",
  "Pode reconhecer suas feridas sem fazer delas a definição de quem você é.",
  "Pode acolher sua história e, ao mesmo tempo, assumir uma posição mais consciente diante do presente.",
];

const MOVIMENTOS = [
  {
    k: "Reconhecer",
    t: "Compreender a história que vive em você",
    d: [
      "Olhar para suas experiências, necessidades emocionais, vínculos, feridas e padrões de comportamento.",
      "Reconhecer como sua história participa da mulher que você é hoje, especialmente nas relações, nas escolhas e na maneira como se percebe.",
    ],
  },
  {
    k: "Integrar",
    t: "Construir uma relação mais consciente consigo mesma",
    d: [
      "Compreender suas emoções, contradições, defesas e necessidades, sem precisar negar ou rejeitar partes de si.",
      "Aproximar aquilo que você pensa, sente, deseja e faz, reconhecendo os conflitos que aparecem nesse caminho.",
    ],
  },
  {
    k: "Sustentar",
    t: "Desenvolver uma posição emocional mais adulta",
    d: [
      "Aprender a reconhecer seus limites, considerar suas necessidades, fazer escolhas mais conscientes e construir vínculos sem precisar abrir mão da própria identidade.",
      "Porque perceber um padrão é importante, mas nem sempre é suficiente para conseguir agir de outra maneira.",
    ],
  },
];

const ENCONTROS = [
  { n: "01", icone: "espelho",
    t: "O Espelho", sub: "quem sou eu para além dos meus papéis?",
    d: ["Um convite para olhar para a própria identidade, reconhecer os papéis que você ocupa e perceber o quanto sua imagem de si pode estar vinculada às expectativas externas."],
    p: "Quem sou eu quando não estou tentando corresponder ao que esperam de mim?" },
  { n: "02", icone: "broto",
    t: "A Criança que Fui", sub: "necessidades, feridas e vínculos",
    d: [
      "Vamos explorar como experiências da infância, necessidades emocionais não atendidas e formas precoces de adaptação podem influenciar a vida adulta.",
      "Abordaremos temas como abandono, rejeição, reconhecimento, pertencimento e segurança emocional.",
    ],
    p: "O que a criança que fui aprendeu que a mulher adulta ainda repete?" },
  { n: "03", icone: "raiz",
    t: "Minhas Raízes", sub: "pertencimento e histórias herdadas",
    d: ["Uma reflexão sobre família, referências afetivas, modelos de relacionamento, lealdades e expectativas que participam da construção da nossa identidade."],
    p: "O que da minha história eu continuo carregando sem perceber?" },
  { n: "04", icone: "escudo",
    t: "A Mulher que Precisei me Tornar", sub: "adaptação e sobrevivência",
    d: [
      "Vamos reconhecer as posições emocionais construídas ao longo da vida: a mulher que sustenta tudo, a que se adapta para preservar os vínculos e a que tenta controlar para se sentir segura.",
      "Compreenderemos a função desses mecanismos e como podem continuar atuando no presente.",
    ],
    p: "O que precisei me tornar para atravessar minha história — e o que já não preciso continuar sendo?" },
  { n: "05", icone: "sol",
    t: "Identidade e Valor", sub: "quem eu sou e quanto me reconheço",
    d: ["Um olhar para a autoestima, o valor pessoal, a necessidade de validação, a autocobrança e a distância entre a identidade que você apresenta ao mundo e aquilo que vive internamente."],
    p: "Quanto do meu valor ainda depende do reconhecimento dos outros?" },
  { n: "06", icone: "lacos",
    t: "Limites e Posicionamento", sub: "aprender a ocupar o próprio lugar",
    d: ["Vamos trabalhar as dificuldades de dizer não, o medo de decepcionar, a culpa, os conflitos e a tendência a abrir mão de si para preservar relações."],
    p: "O que acontece dentro de mim quando preciso me escolher e alguém pode não gostar?" },
  { n: "07", icone: "lua",
    t: "Desejos, Escolhas e Autoria", sub: "a mulher que desejo ser",
    d: ["Uma oportunidade de reconhecer desejos que foram adiados, questionar escolhas automáticas e olhar para possibilidades mais coerentes com o momento presente."],
    p: "Se eu não precisasse continuar repetindo minha história, o que escolheria construir?" },
  { n: "08", icone: "espiral",
    t: "Mulher Inteira", sub: "integrar a história e sustentar novos movimentos",
    d: [
      "Um encontro de integração das compreensões construídas ao longo da jornada.",
      "Vamos revisitar percepções importantes, reconhecer os movimentos iniciados e refletir sobre como dar continuidade a uma relação mais consciente consigo mesma.",
    ],
    p: "Como posso continuar ao meu lado enquanto minha vida se transforma?" },
];

const RECURSOS = [
  ["Gravações dos encontros", "Você poderá assistir novamente às aulas, retomar uma reflexão importante ou acompanhar o conteúdo quando não puder participar ao vivo."],
  ["Resumos de cada encontro", "Após as aulas, você terá materiais organizados com os principais temas, conceitos e reflexões trabalhados."],
  ["Caderno de Travessia", "Um material autoral com exercícios, perguntas e espaços de registro que ajudam a aproximar os conteúdos da sua própria experiência."],
  ["Grupo exclusivo de participantes", "Um espaço para orientações, avisos e continuidade das reflexões durante o período da mentoria."],
];

const PARA_QUEM = [
  "Sente que se perdeu de si em meio aos relacionamentos, à maternidade, ao trabalho ou às responsabilidades.",
  "Percebe que repete padrões emocionais, mesmo quando sabe que eles lhe fazem mal.",
  "Tem dificuldade de estabelecer limites sem sentir culpa ou medo de rejeição.",
  "Cuida de todos, mas raramente encontra espaço para reconhecer as próprias necessidades.",
  "Sente insegurança, autocobrança ou necessidade constante de aprovação.",
  "Tem dificuldade de reconhecer o próprio valor, mesmo sendo competente e responsável.",
  "Está atravessando um término, uma mudança, uma transição ou um recomeço.",
  "Deseja compreender como suas experiências de infância continuam influenciando a vida adulta.",
  "Quer desenvolver mais autonomia, maturidade emocional e consciência nas relações.",
  "Sente que chegou o momento de viver com mais coerência entre aquilo que sente, deseja e escolhe.",
];

const INCLUIDO = [
  "Acesso às gravações dos encontros durante a mentoria.",
  "Resumos dos conteúdos de cada aula.",
  "Caderno de Travessia com exercícios e reflexões.",
  "Materiais complementares disponibilizados ao longo do percurso.",
  "Grupo exclusivo de participantes.",
];

const FAQ = [
  {
    q: "Preciso estar vivendo uma crise para participar?",
    a: "Não. A mentoria também é destinada a mulheres que estão em um momento de transição, desejam se conhecer melhor ou percebem que alguns padrões já não fazem sentido, mesmo quando a vida parece estar funcionando normalmente.",
  },
  {
    q: "Os encontros são ao vivo?",
    a: "Sim. São oito encontros semanais, on-line e em grupo, ao longo de dois meses.",
  },
  {
    q: "E se eu não conseguir participar de algum encontro?",
    a: "As aulas são gravadas para que você possa assistir posteriormente ou revisitar os conteúdos. Você também receberá resumos com os principais temas e reflexões trabalhados.",
  },
  {
    q: "Preciso compartilhar minha história com o grupo?",
    a: "Não. Você será convidada a refletir e participar, mas não precisará expor experiências que não deseja compartilhar. Seu ritmo e seus limites serão respeitados.",
  },
  {
    q: "Preciso já fazer terapia ou conhecer psicologia?",
    a: "Não. Os conteúdos são apresentados em linguagem acessível e relacionados a situações concretas da vida cotidiana.",
  },
  {
    q: "A mentoria substitui a psicoterapia?",
    a: "Não. A Mentoria Mulher Inteira é uma experiência de desenvolvimento e autoconhecimento emocional em grupo. Não substitui avaliação, psicoterapia ou tratamento individual de saúde mental. Se você já realiza psicoterapia, poderá considerar a mentoria como uma atividade complementar ao seu processo.",
  },
  {
    q: "Preciso ter lido Mulheres que Correm com os Lobos?",
    a: "Não. A mentoria é uma jornada independente. Embora dialogue com questões simbólicas e com o projeto Entre Contos & Espelhos, não exige leitura prévia.",
  },
  {
    q: "Receberei materiais para acompanhar as aulas?",
    a: "Sim. O percurso inclui o Caderno de Travessia, resumos dos encontros e materiais complementares.",
  },
  {
    q: "Por quanto tempo terei acesso às gravações?",
    a: "As gravações ficam disponíveis durante o período de dois meses da mentoria.",
  },
  {
    q: "Qual é o investimento?",
    a: "O investimento é de R$ 697,00 à vista ou quatro parcelas de R$ 174,25 sem juros.",
  },
];

/* Dados estruturados — gerados dos mesmos textos visíveis na página. */
const JSON_LD = JSON.stringify([
  {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "Mentoria Mulher Inteira",
    description: SEO.description,
    url: `${BASE_URL}${PATH}`,
    inLanguage: "pt-BR",
    image: `${BASE_URL}${IMG.capa}`,
    provider: {
      "@type": "Person",
      name: "Loren Lorenço",
      jobTitle: "Psicanalista e psicoterapeuta",
      url: BASE_URL,
    },
    offers: {
      "@type": "Offer",
      category: "Paid",
      price: "697.00",
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      url: `${BASE_URL}${PATH}`,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseSchedule: { "@type": "Schedule", repeatFrequency: "Weekly", repeatCount: 8 },
      instructor: { "@type": "Person", name: "Loren Lorenço" },
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
]).replace(/</g, "\\u003c");

/* ══════════════════════════════════════════════════════════════════════════ */
/*  PÁGINA                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
const MentoriaMulherInteira = () => {
  /* CTA fixo no mobile só aparece depois que o CTA do hero sai da tela —
     assim a primeira dobra não mostra dois botões iguais. */
  const heroCta = useRef<HTMLDivElement>(null);
  const [mostrarFixo, setMostrarFixo] = useState(false);
  useEffect(() => {
    const el = heroCta.current;
    if (!el || typeof IntersectionObserver === "undefined") { setMostrarFixo(true); return; }
    const io = new IntersectionObserver(([e]) => setMostrarFixo(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const card = { backgroundColor: "rgba(255,252,244,0.6)", border: `1px solid ${C.border}` };

  return (
    <>
      <SEOHead
        title={SEO.title}
        description={SEO.description}
        canonicalPath={PATH}
        ogImage="/images/mentoria-og.jpg"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />

      <main
        className="overflow-hidden pb-24 lg:pb-0"
        style={{ fontFamily: serif, backgroundColor: C.paper, color: C.forest, contain: "paint" }}
      >

        {/* ─── PRIMEIRA DOBRA ──────────────────────────────────────────── */}
        <section className="flex flex-col lg:flex-row lg:min-h-[92vh]" style={{ backgroundColor: C.forest }}>

          {/* Faixa de imagem — só mobile */}
          <div className="relative lg:hidden h-[150px] overflow-hidden">
            <img
              src={IMG.heroMobile}
              alt="Mulher de olhos fechados e rosto voltado para a luz, cercada de folhagens — símbolo de reconexão consigo mesma"
              className="w-full h-full object-cover object-[center_62%]"
              width={400} height={260}
              {...{ fetchpriority: "high" }} loading="eager" decoding="async"
            />
            <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 45%, ${C.forest})` }} />
          </div>

          {/* Texto */}
          <div className="flex-1 flex flex-col justify-center px-5 pt-5 pb-10 md:px-12 lg:px-16 xl:px-24 lg:py-20">
            <h1 className="mb-5">
              <span
                className="block text-[12px] tracking-[0.3em] uppercase mb-2"
                style={{ fontFamily: sans, fontWeight: 500, color: C.goldSoft }}
              >
                Mentoria Mulher Inteira
              </span>
              <span className="sr-only">: </span>
              <span
                className="block text-lg md:text-xl italic mb-4"
                style={{ fontFamily: serif, color: C.goldSoft }}
              >
                Reconexão feminina, identidade e força emocional.
              </span>
              <span className="sr-only"> </span>
              <span
                className="block text-[1.9rem] sm:text-4xl xl:text-[3.1rem] leading-[1.08] tracking-tight max-w-2xl"
                style={{ fontFamily: serif, fontWeight: 500, color: C.cream }}
              >
                Você aprendeu a ser tantas mulheres ao longo da vida. Mas quem é você para além da
                mulher que <em style={{ color: C.goldSoft, fontWeight: 500 }}>precisou se tornar?</em>
              </span>
            </h1>

            <div
              className="space-y-3 text-base md:text-lg leading-relaxed max-w-xl mb-5"
              style={{ fontFamily: sans, color: "rgba(241,233,214,0.9)" }}
            >
              <p>
                Talvez você tenha aprendido a ser forte, a cuidar, a corresponder às expectativas e a
                sustentar tudo, mesmo quando alguma parte sua precisava de atenção.
              </p>
              <p>
                E, aos poucos, suas necessidades, seus desejos e até sua própria identidade foram
                ficando em segundo plano.
              </p>
              <p>
                A Mentoria Mulher Inteira é uma jornada de autoconhecimento feminino e desenvolvimento
                emocional, construída para mulheres que desejam compreender sua história, reconhecer os
                padrões que se repetem e desenvolver novas formas de se relacionar consigo mesmas e com
                os outros.
              </p>
            </div>

            <p className="lg:hidden text-xl leading-snug italic mb-5" style={{ fontFamily: serif, color: C.goldSoft }}>
              Integre quem você foi, sustente quem você é e geste quem deseja se tornar.
            </p>

            <ul className="flex flex-wrap gap-2 mb-7" aria-label="Formato da mentoria">
              {["2 meses", "8 encontros on-line ao vivo", "Gravações", "Resumos", "Caderno de Travessia"].map((f) => (
                <li
                  key={f}
                  className="text-[13px] px-3 py-1.5 rounded-full"
                  style={{ fontFamily: sans, color: C.cream, border: `1px solid ${C.goldSoft}66`, backgroundColor: "rgba(241,233,214,0.06)" }}
                >
                  {f}
                </li>
              ))}
            </ul>

            <div ref={heroCta} className="flex flex-col items-stretch sm:items-start gap-3">
              <Cta label="Quero conhecer a mentoria" />
              <Oferta light />
            </div>
          </div>

          {/* Figura feminina em arco — desktop */}
          <div
            className="hidden lg:flex lg:w-[42%] flex-col items-center justify-center px-12 py-16 relative"
            style={paperBg()}
          >
            <Ramo className="w-28 left-6 bottom-6 opacity-70" />
            <Ramo className="w-24 right-6 top-8 opacity-60 -scale-x-100 rotate-180" color={C.terracota} />
            <div className="p-2" style={{ border: `1px solid ${C.gold}88`, borderRadius: "999px 999px 6px 6px" }}>
              <img
                src={IMG.hero}
                alt="Mulher de olhos fechados e rosto voltado para a luz, cercada de folhagens — símbolo de reconexão consigo mesma"
                className="block w-[300px] xl:w-[340px] h-[520px] xl:h-[580px] object-cover object-top"
                style={{ borderRadius: "999px 999px 4px 4px" }}
                width={400} height={880}
                loading="lazy" decoding="async"
              />
            </div>
            <p className="mt-7 text-center text-xl leading-snug" style={{ fontFamily: serif, fontStyle: "italic", color: C.forest }}>
              Integre quem você foi,<br />
              sustente quem você é<br />
              <span style={{ color: C.terracota }}>e geste quem deseja se tornar.</span>
            </p>
          </div>
        </section>

        {/* ─── 1. ALGUMA COISA PEDINDO ATENÇÃO ─────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-5xl mx-auto">
            <Fio />
            <H2 className="max-w-3xl">
              Alguma coisa dentro de você{" "}
              <em style={{ color: C.terracota }}>está pedindo atenção?</em>
            </H2>
            <div className="space-y-4 mb-10 max-w-3xl">
              <Txt>Nem toda mulher procura uma jornada de autoconhecimento porque sua vida está desmoronando.</Txt>
              <Txt>
                Algumas chegam pela dor. Outras, pelo cansaço de sustentar tudo. E há aquelas que
                percebem que chegou o momento de viver de outra maneira.
              </Txt>
            </div>
            <div className="grid md:grid-cols-3 gap-4 md:gap-5 mb-10">
              {MOMENTOS.map((m, i) => (
                <div
                  key={m.t}
                  className="rounded-sm px-6 py-6"
                  style={{ ...card, borderTop: `3px solid ${C.terracota}` }}
                >
                  <span className="block text-2xl leading-none mb-3" style={{ fontFamily: serif, color: C.gold }}>
                    0{i + 1}
                  </span>
                  <h3 className="text-[1.4rem] leading-tight mb-3" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
                    {m.t}
                  </h3>
                  <div className="space-y-2.5">
                    {m.d.map((p) => (
                      <p key={p} className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Destaque center>
              Você não precisa esperar que tudo desmorone{" "}
              <em style={{ color: C.terracota }}>para começar a olhar para si.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 2. A MULHER QUE VOCÊ PRECISOU SE TORNAR ─────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-3xl mx-auto">
            <Fio />
            <H2>
              A mulher que você precisou se tornar{" "}
              <em style={{ color: C.terracota }}>também tem uma história</em>
            </H2>
            <Txt className="mb-5">Talvez você tenha aprendido muito cedo a não dar trabalho.</Txt>
            <div className="space-y-2 mb-6 pl-5" style={{ borderLeft: `1px solid ${C.gold}88` }}>
              {APRENDEU.map((l) => (
                <p key={l} className="text-[1.3rem] md:text-[1.5rem] leading-snug" style={{ fontFamily: serif, fontStyle: "italic", color: C.forest }}>
                  {l}
                </p>
              ))}
            </div>
            <Txt className="mb-8">
              E, sem perceber, foi construindo formas de existir que ajudaram você a atravessar
              situações difíceis.
            </Txt>
            <div className="space-y-3 mb-8">
              {MULHERES.map((l) => (
                <div key={l} className="rounded-sm px-5 py-4" style={card}>
                  <p className="text-[1.2rem] md:text-[1.3rem] leading-snug" style={{ fontFamily: serif, color: C.forest }}>{l}</p>
                </div>
              ))}
            </div>
            <div className="space-y-5 mb-10">
              <Txt>
                Esses comportamentos não surgem necessariamente de uma escolha consciente. Muitas
                vezes, são formas de proteção e adaptação desenvolvidas ao longo da história.
              </Txt>
              <Txt>
                O problema começa quando aquilo que um dia ajudou você a se proteger passa a limitar
                suas possibilidades de viver.
              </Txt>
            </div>
            <Destaque>
              Na Mulher Inteira, não vamos combater a mulher que você precisou ser.{" "}
              <em style={{ color: C.terracota }}>
                Vamos compreender como ela se constituiu e abrir espaço para aquela que você deseja se tornar.
              </em>
            </Destaque>
          </div>
        </section>

        {/* ─── 3. O QUE SIGNIFICA SER UMA MULHER INTEIRA ───────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-5xl mx-auto grid md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] gap-8 md:gap-14 items-start">
            <img
              src={IMG.selo}
              alt="Símbolo da Mentoria Mulher Inteira: duas metades, verde e terracota, costuradas por um fio dourado"
              className="w-[150px] md:w-full h-auto mx-auto md:sticky md:top-8"
              width={675} height={1108}
              loading="lazy" decoding="async"
            />
            <div>
              <Eyebrow>O conceito</Eyebrow>
              <H2>O que significa ser uma <em style={{ color: C.terracota }}>Mulher Inteira?</em></H2>
              <div className="space-y-4 mb-6">
                <Txt>Ser uma Mulher Inteira não significa ser perfeita.</Txt>
                <Txt>Não significa deixar de sentir medo, nunca mais sofrer ou aprender a dar conta de tudo sozinha.</Txt>
                <Txt>
                  Também não significa apagar o passado, rejeitar sua história ou abandonar partes de si
                  para construir uma nova identidade.
                </Txt>
              </div>
              <p className="text-[1.4rem] md:text-[1.7rem] leading-snug mb-6" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
                Ser uma Mulher Inteira é desenvolver a capacidade de reconhecer, acolher e integrar suas
                diferentes partes{" "}
                <em style={{ color: C.terracota, fontWeight: 500 }}>sem permanecer limitada por elas.</em>
              </p>
              <Txt className="mb-4">É compreender que você pode ser forte e vulnerável.</Txt>
              <ul className="space-y-2.5 mb-8">
                {PODE.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <Dot />
                    <span className="text-base md:text-[17px] leading-relaxed" style={{ fontFamily: sans, color: C.forest }}>{p}</span>
                  </li>
                ))}
              </ul>
              <Destaque>
                Porque maturidade emocional não é deixar de sentir.{" "}
                <em style={{ color: C.terracota }}>
                  É aprender a se relacionar com aquilo que sente, sem entregar a direção da própria vida
                  aos medos, às culpas e aos padrões que um dia precisou desenvolver.
                </em>
              </Destaque>
            </div>
          </div>
        </section>

        {/* ─── 4. RECONHECER, INTEGRAR E SUSTENTAR ─────────────────────── */}
        <section className="relative px-5 py-16 md:px-12 md:py-24" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-32 right-8 bottom-8 opacity-30" color={C.goldSoft} />
          <div className="max-w-5xl mx-auto relative">
            <Eyebrow light>A jornada</Eyebrow>
            <H2 light className="max-w-3xl">
              Uma jornada para{" "}
              <em style={{ color: C.goldSoft }}>reconhecer, integrar e sustentar</em>
            </H2>
            <Txt light className="mb-10 max-w-2xl">
              A Mentoria Mulher Inteira foi construída sobre três movimentos que se complementam.
            </Txt>
            <div className="grid md:grid-cols-3 gap-4 md:gap-5 mb-12">
              {MOVIMENTOS.map((m) => (
                <div
                  key={m.k}
                  className="rounded-sm px-6 py-7"
                  style={{ border: `1px solid ${C.goldSoft}55`, backgroundColor: "rgba(241,233,214,0.05)" }}
                >
                  <p className="text-[12px] tracking-[0.28em] uppercase mb-3" style={{ fontFamily: sans, fontWeight: 600, color: C.goldSoft }}>
                    {m.k}
                  </p>
                  <h3 className="text-[1.4rem] leading-tight mb-3" style={{ fontFamily: serif, fontWeight: 600, color: C.cream }}>
                    {m.t}
                  </h3>
                  <div className="space-y-2.5">
                    {m.d.map((p) => (
                      <p key={p} className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: "rgba(241,233,214,0.86)" }}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[1.4rem] md:text-[1.75rem] leading-snug max-w-3xl mb-10" style={{ fontFamily: serif, color: C.cream }}>
              A transformação não acontece apenas quando você compreende sua história,{" "}
              <em style={{ color: C.goldSoft }}>mas também quando começa a construir e sustentar novas respostas diante da vida.</em>
            </p>
            <Cta label="Quero iniciar minha travessia" className="w-full sm:w-auto" />
          </div>
        </section>

        {/* ─── 5. OS OITO ENCONTROS ────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-3xl mx-auto">
            <Eyebrow>2 meses · 8 encontros</Eyebrow>
            <H2>O que vamos trabalhar <em style={{ color: C.terracota }}>nos oito encontros?</em></H2>
            <div className="space-y-4 mb-12">
              <Txt>Durante dois meses, percorreremos oito territórios de reflexão e desenvolvimento emocional.</Txt>
              <Txt>
                Cada encontro aprofunda uma dimensão da sua história e amplia a compreensão de como você
                se relaciona consigo mesma, com os outros e com a vida.
              </Txt>
            </div>

            <ol className="relative">
              <span aria-hidden="true" className="absolute left-[21px] top-3 bottom-3 w-px" style={{ backgroundColor: `${C.gold}66` }} />
              {ENCONTROS.map((e) => (
                <li key={e.n} className="relative flex gap-4 pb-10 last:pb-0">
                  <span
                    className="relative z-10 flex items-center justify-center shrink-0 w-11 h-11 rounded-full"
                    style={{ backgroundColor: C.paper, border: `1px solid ${C.gold}99` }}
                  >
                    <Icone nome={e.icone} />
                  </span>
                  <div className="pt-0.5 min-w-0">
                    <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ fontFamily: sans, fontWeight: 500, color: C.terracota }}>
                      Encontro {e.n}
                    </p>
                    <h3 className="text-[1.45rem] md:text-[1.7rem] leading-tight mb-3" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
                      {e.t}: <span style={{ fontWeight: 400, fontStyle: "italic" }}>{e.sub}</span>
                    </h3>
                    <div className="space-y-2.5 mb-4">
                      {e.d.map((p) => (
                        <p key={p} className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{p}</p>
                      ))}
                    </div>
                    <div className="rounded-sm px-4 py-3" style={{ ...card, borderLeft: `2px solid ${C.terracota}` }}>
                      <p className="text-[11px] tracking-[0.18em] uppercase mb-1" style={{ fontFamily: sans, fontWeight: 600, color: C.gold }}>
                        Pergunta central
                      </p>
                      <p className="text-[1.15rem] md:text-[1.25rem] leading-snug italic" style={{ fontFamily: serif, color: C.forest }}>
                        {e.p}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ─── 6. COMO FUNCIONA ────────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto">
            <div className="max-w-3xl">
              <Eyebrow>Como funciona</Eyebrow>
              <H2>Como funciona a <em style={{ color: C.terracota }}>Mentoria Mulher Inteira?</em></H2>
              <div className="space-y-4 mb-12">
                <Txt>A jornada acontece em grupo, em um ambiente de escuta, reflexão e respeito às diferentes histórias.</Txt>
                <Txt>São oito encontros semanais, on-line e ao vivo, distribuídos ao longo de dois meses.</Txt>
                <Txt>
                  Durante os encontros, trabalharemos conteúdos sobre desenvolvimento emocional,
                  identidade, vínculos, padrões e processos de amadurecimento psíquico, combinando
                  explicações, reflexões e exercícios.
                </Txt>
                <Txt>A proposta não é oferecer respostas prontas sobre o que você deve fazer com sua vida.</Txt>
                <Txt>É ampliar sua consciência para que você possa compreender melhor suas experiências e construir escolhas próprias.</Txt>
              </div>

              <h3 className="text-[1.6rem] md:text-[2rem] leading-tight mb-4" style={{ fontFamily: serif, fontWeight: 500, color: C.forest }}>
                Seu percurso continua <em style={{ color: C.terracota }}>entre os encontros</em>
              </h3>
              <div className="space-y-4 mb-8">
                <Txt>O desenvolvimento emocional não obedece ao ritmo de um calendário.</Txt>
                <Txt>
                  Algumas compreensões surgem enquanto estamos conversando. Outras aparecem dias depois,
                  quando uma situação cotidiana desperta uma percepção diferente.
                </Txt>
                <Txt>Por isso, a mentoria oferece recursos para você revisitar os conteúdos e acompanhar seu próprio processo.</Txt>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 md:gap-5 mb-10">
              {RECURSOS.map(([t, d]) => (
                <div key={t} className="rounded-sm px-6 py-6" style={card}>
                  <h4 className="text-[1.35rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{t}</h4>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{d}</p>
                </div>
              ))}
            </div>
            <Destaque>
              Cada mulher realiza a própria travessia,{" "}
              <em style={{ color: C.terracota }}>no seu tempo, a partir da sua história.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 7. CADERNO DE TRAVESSIA ─────────────────────────────────── */}
        <section className="relative px-5 py-16 md:px-12 md:py-24" style={{ backgroundColor: C.forest }}>
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Mockup: capa em destaque + páginas internas empilhadas atrás */}
            <div className="w-full max-w-[400px] sm:max-w-[470px] lg:max-w-[540px] mx-auto pr-[17%]">
            <div className="relative w-full aspect-[640/904]">
              {[
                { rot: "rotate-[7deg]",  x: "translate-x-[16%]", t: "Minha próxima travessia", p: "O que me comprometo a não abandonar novamente em mim?" },
                { rot: "rotate-[3.5deg]", x: "translate-x-[8%]",  t: "O que a adulta em mim precisa fazer agora?", p: "Quando o padrão aparecer, eu vou…" },
              ].map((pg) => (
                <div
                  key={pg.t}
                  aria-hidden="true"
                  className={`absolute inset-0 ${pg.x} ${pg.rot} origin-bottom-left rounded-[3px] px-[9%] pt-[12%] shadow-xl`}
                  style={{ ...paperBg(), border: `1px solid ${C.border}` }}
                >
                  <div className="ml-auto w-[62%]">
                    <p className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase mb-2" style={{ fontFamily: sans, color: C.gold }}>Caderno de Travessia</p>
                    <p className="text-[15px] sm:text-lg leading-tight mb-3" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{pg.t}</p>
                    <p className="text-[11px] sm:text-xs italic mb-4" style={{ fontFamily: serif, color: C.terracota }}>{pg.p}</p>
                    {Array.from({ length: 9 }).map((_, i) => (
                      <span key={i} className="block h-px mb-[9%]" style={{ backgroundColor: `${C.gold}55` }} />
                    ))}
                  </div>
                </div>
              ))}
              <picture>
                <source media="(min-width: 640px)" srcSet={IMG.capa} />
                <img
                  src={IMG.capaMobile}
                  alt="Capa do Caderno de Travessia da Mentoria Mulher Inteira: mulher de olhos fechados diante de um sol dourado, rio, montanhas e folhagens"
                  className="relative w-full h-full object-cover rounded-[3px]"
                  style={{ boxShadow: "0 30px 60px -20px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,0,0,0.08)" }}
                  width={640} height={904}
                  loading="lazy" decoding="async"
                />
              </picture>
              {/* lombada */}
              <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3%] rounded-l-[3px]" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0))" }} />
            </div>
            </div>

            {/* Texto */}
            <div>
              <Eyebrow light>O registro da sua jornada</Eyebrow>
              <H2 light className="!mb-3">Caderno de Travessia</H2>
              <p className="text-xl md:text-2xl leading-snug mb-7" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>
                Porque algumas descobertas precisam de um lugar para permanecer.
              </p>
              <div className="space-y-4 mb-8">
                <Txt light>
                  Ao longo da Mentoria Mulher Inteira, você terá acesso a um caderno autoral desenvolvido
                  para acompanhar sua experiência.
                </Txt>
                <Txt light>
                  Nele, poderá registrar percepções, reconhecer situações que despertam determinadas
                  emoções, refletir sobre seus padrões e acompanhar os movimentos que começam a surgir.
                </Txt>
                <Txt light>O caderno não é uma prova, uma obrigação ou um conjunto de respostas certas.</Txt>
                <Txt light>É um convite para observar a si mesma com mais consciência.</Txt>
                <Txt light>
                  Um espaço entre o que foi vivido, o que começa a ser compreendido e aquilo que ainda
                  está sendo construído.
                </Txt>
              </div>
              <p className="text-[1.4rem] md:text-[1.75rem] leading-snug" style={{ fontFamily: serif, color: C.cream }}>
                Mais do que um material de apoio,{" "}
                <em style={{ color: C.goldSoft }}>o Caderno de Travessia será o registro do seu encontro com a própria história.</em>
              </p>
            </div>
          </div>
        </section>

        {/* ─── 8. PARA QUEM É ──────────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-5xl mx-auto">
            <div className="max-w-3xl">
              <Eyebrow>Para quem é a mentoria</Eyebrow>
              <H2>Para quem é a <em style={{ color: C.terracota }}>Mentoria Mulher Inteira?</em></H2>
              <Txt className="mb-5">
                Esta jornada foi pensada para mulheres que desejam aprofundar seu autoconhecimento e
                desenvolver uma relação mais consciente com suas emoções, sua identidade e seus vínculos.
              </Txt>
              <Txt className="mb-6">
                <strong style={{ color: C.forest, fontWeight: 600 }}>Especialmente para você que:</strong>
              </Txt>
            </div>
            <ul className="grid md:grid-cols-2 gap-x-10 gap-y-3.5 mb-12">
              {PARA_QUEM.map((p) => (
                <li key={p} className="flex items-start gap-3 pb-3" style={{ borderBottom: `1px solid ${C.border}` }}>
                  <Dot />
                  <span className="text-base leading-relaxed" style={{ fontFamily: sans, color: C.forest }}>{p}</span>
                </li>
              ))}
            </ul>
            <Destaque center>
              Você não precisa chegar pronta, saber exatamente o que procura{" "}
              <em style={{ color: C.terracota }}>ou ter todas as respostas.</em>
            </Destaque>
            <Txt className="text-center mt-5">A disposição de olhar para si já pode ser um começo.</Txt>
          </div>
        </section>

        {/* ─── 9. ENTRE CONTOS & ESPELHOS ──────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-4xl mx-auto">
            <Eyebrow>Entre Contos &amp; Espelhos e Mentoria Mulher Inteira</Eyebrow>
            <H2>Dos contos para <em style={{ color: C.terracota }}>a sua própria história</em></H2>
            <div className="space-y-4 mb-8 max-w-3xl">
              <Txt>
                Os contos, mitos e narrativas simbólicas podem despertar reconhecimentos importantes sobre
                nossos medos, desejos, conflitos e formas de existir.
              </Txt>
              <Txt>
                No projeto <strong style={{ color: C.forest, fontWeight: 600 }}>Entre Contos &amp; Espelhos</strong>,
                utilizamos essas histórias como possibilidades de encontro com aspectos do nosso mundo interior.
              </Txt>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <div className="px-6 py-6 rounded-sm" style={card}>
                <p className="text-2xl" style={{ fontFamily: serif, fontStyle: "italic", color: C.forest }}>Os contos oferecem espelhos.</p>
              </div>
              <div className="px-6 py-6 rounded-sm" style={{ ...card, borderLeft: `2px solid ${C.terracota}` }}>
                <p className="text-2xl" style={{ fontFamily: serif, fontStyle: "italic", color: C.terracota }}>Mas reconhecer-se é apenas o início.</p>
              </div>
            </div>
            <div className="space-y-4 mb-10 max-w-3xl">
              <Txt>
                Na <strong style={{ color: C.forest, fontWeight: 600 }}>Mentoria Mulher Inteira</strong>, o olhar
                se volta de maneira mais aprofundada para a sua própria história.
              </Txt>
              <Txt>
                Para os vínculos que você construiu, os padrões que desenvolveu, as formas como aprendeu a
                se proteger e as possibilidades que deseja construir.
              </Txt>
              <Txt>
                Você não precisa ter participado do Entre Contos &amp; Espelhos ou conhecer o livro{" "}
                <em>Mulheres que Correm com os Lobos</em> para fazer parte da mentoria.
              </Txt>
            </div>
            <Destaque center>
              O conto pode despertar uma pergunta.{" "}
              <em style={{ color: C.terracota }}>A mentoria oferece um percurso para você se aproximar das suas próprias respostas.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 10. QUEM CONDUZ ─────────────────────────────────────────── */}
        <section style={{ backgroundColor: C.forestDk }}>
          <div className="flex flex-col lg:flex-row lg:items-stretch">
            <div className="lg:w-[42%]">
              <picture>
                <source media="(min-width: 1024px)" srcSet={IMG.loren} />
                <img
                  src={IMG.lorenMobile}
                  alt="Loren Lorenço, psicanalista e psicoterapeuta, criadora da Mentoria Mulher Inteira"
                  className="w-full h-full object-cover object-[center_20%] max-h-[60vh] lg:max-h-none"
                  width={520} height={781}
                  loading="lazy" decoding="async"
                />
              </picture>
            </div>
            <div className="lg:w-[58%] flex flex-col justify-center px-5 py-14 md:px-12 lg:px-14 lg:py-20">
              <Eyebrow light>Quem conduz</Eyebrow>
              <H2 light className="!mb-2">Quem conduzirá esta jornada?</H2>
              <p className="text-xl md:text-2xl italic mb-7" style={{ fontFamily: serif, color: C.goldSoft }}>
                Loren Lorenço — Psicanalista e Psicoterapeuta
              </p>
              <div className="space-y-4 max-w-xl">
                <Txt light>
                  <span style={{ color: C.cream }}>
                    Sou Loren Lorenço, psicoterapeuta e criadora da Clínica do Vínculo e do projeto Entre
                    Contos &amp; Espelhos.
                  </span>
                </Txt>
                <Txt light>
                  Meu trabalho é dedicado à compreensão da estrutura emocional, dos padrões de vínculo e das
                  formas de adaptação que desenvolvemos ao longo da vida.
                </Txt>
                <Txt light>
                  Integro referenciais da psicanálise, psicologia complexa junguiana, desenvolvimento humano
                  e neurobiologia do trauma para investigar como a história de cada pessoa participa da
                  construção de sua identidade, de suas escolhas e de seus relacionamentos.
                </Txt>
                <Txt light>
                  Ao longo da minha trajetória clínica, venho acompanhando mulheres que aprenderam a
                  sustentar muitas responsabilidades, mas que nem sempre encontraram espaço para reconhecer
                  suas próprias necessidades.
                </Txt>
                <Txt light>
                  Mulheres que funcionam, produzem, cuidam e seguem em frente, mesmo quando uma parte
                  importante da sua vida emocional permanece sem atenção.
                </Txt>
                <Txt light>
                  Acredito que amadurecer emocionalmente não significa rejeitar nossa história, mas
                  desenvolver condições de compreendê-la e assumir uma posição mais consciente diante da vida.
                </Txt>
                <Txt light>Foi a partir dessa compreensão que nasceu a Mentoria Mulher Inteira.</Txt>
                <p className="text-[1.3rem] md:text-2xl leading-snug pt-2" style={{ fontFamily: serif, color: C.cream }}>
                  <em style={{ color: C.goldSoft }}>
                    Um espaço para integrar quem fomos, sustentar quem somos e gestar quem desejamos nos tornar.
                  </em>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 11. SUA JORNADA + INVESTIMENTO ──────────────────────────── */}
        <section id="oferta" className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-2xl mx-auto rounded-sm overflow-hidden" style={{ border: `1px solid ${C.border}`, backgroundColor: "rgba(255,252,244,0.7)" }}>
            <div className="px-6 py-8 text-center" style={{ backgroundColor: C.forest }}>
              <Eyebrow light center>Turma {TURMA}</Eyebrow>
              <H2 light center className="!mb-4">Sua jornada Mulher Inteira</H2>
              <p className="text-lg md:text-xl leading-snug" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>
                Integre quem você foi. Sustente quem você é.<br className="hidden sm:block" /> Geste quem deseja se tornar.
              </p>
            </div>
            <div className="px-6 py-8">
              <dl className="mb-8">
                {[
                  ["Duração", "2 meses"],
                  ["Formato", "On-line, em grupo"],
                  ["Encontros", "8 encontros semanais ao vivo"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-2.5" style={{ borderBottom: `1px solid ${C.border}` }}>
                    <dt className="text-[12px] tracking-[0.16em] uppercase" style={{ fontFamily: sans, color: C.sage }}>{k}</dt>
                    <dd className="text-base text-right" style={{ fontFamily: sans, color: C.forest }}>{v}</dd>
                  </div>
                ))}
              </dl>

              <p className="text-[12px] tracking-[0.16em] uppercase mb-3" style={{ fontFamily: sans, color: C.sage }}>Inclui</p>
              <ul className="space-y-2.5 mb-9">
                {INCLUIDO.map((i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Dot />
                    <span className="text-base leading-relaxed" style={{ fontFamily: sans, color: C.forest }}>{i}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center mb-7 pt-7" style={{ borderTop: `1px solid ${C.border}` }}>
                <p className="text-[12px] tracking-[0.2em] uppercase mb-3" style={{ fontFamily: sans, color: C.gold }}>Investimento</p>
                <p className="leading-none mb-2" style={{ color: C.forest }}>
                  <span className="text-5xl md:text-6xl" style={{ fontFamily: serif, fontWeight: 500 }}>R$ 697,00</span>
                  <span className="text-lg ml-1" style={{ fontFamily: serif }}>à vista</span>
                </p>
                <p className="text-base mb-5" style={{ fontFamily: sans, color: C.sage }}>
                  Ou <strong style={{ color: C.forest, fontWeight: 600 }}>4x de R$ 174,25 sem juros</strong>.
                </p>
                <Txt className="max-w-md mx-auto">
                  Um investimento em uma jornada de autoconhecimento, desenvolvimento emocional e construção
                  de novas possibilidades de se relacionar consigo mesma.
                </Txt>
              </div>
              <div className="flex flex-col items-stretch gap-4">
                <Cta label="Quero saber como participar" />
                <p className="text-[14px] leading-snug text-center italic" style={{ fontFamily: sans, color: C.sage }}>
                  Consulte as informações sobre inscrições e disponibilidade de vagas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 12. PERGUNTAS FREQUENTES ────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-3xl mx-auto">
            <Fio center />
            <H2 center>Perguntas frequentes <em style={{ color: C.terracota }}>sobre a Mentoria Mulher Inteira</em></H2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-sm px-5 md:px-6"
                  style={{ backgroundColor: "rgba(255,252,244,0.65)", border: `1px solid ${C.border}` }}
                >
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-start justify-between gap-4 py-4">
                    <h3 className="text-[1.25rem] leading-snug" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{f.q}</h3>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-open:rotate-45 shrink-0 text-2xl leading-none"
                      style={{ color: C.terracota, fontFamily: sans, fontWeight: 300 }}
                    >+</span>
                  </summary>
                  <p className="text-base leading-relaxed pb-5" style={{ fontFamily: sans, color: C.sage }}>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 13. ÚLTIMA DOBRA ────────────────────────────────────────── */}
        <section className="relative px-5 py-20 md:px-12 md:py-28" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-28 left-8 top-10 opacity-25" color={C.goldSoft} />
          <div className="max-w-2xl mx-auto text-center relative">
            <Fio light center />
            <H2 light center>
              Talvez você não precise <em style={{ color: C.goldSoft }}>se tornar outra mulher.</em>
            </H2>
            <div className="space-y-2 mb-8">
              <Txt light>Talvez precise, primeiro, reconhecer a história daquela que você já é.</Txt>
              <Txt light>Compreender o que precisou aprender.</Txt>
              <Txt light>Acolher aquilo que ainda dói.</Txt>
              <Txt light>Reconhecer os padrões que continuam se repetindo.</Txt>
              <Txt light>
                E descobrir que existem outras maneiras de permanecer nos vínculos, fazer escolhas e
                ocupar seu lugar na própria vida.
              </Txt>
            </div>
            <div className="text-[1.35rem] md:text-2xl leading-snug mb-10 space-y-1" style={{ fontFamily: serif, color: C.cream }}>
              <p>A mulher que você foi faz parte da sua história.</p>
              <p>A mulher que você é merece ser reconhecida.</p>
              <p><em style={{ color: C.goldSoft }}>E a mulher que deseja se tornar precisa encontrar espaço para existir.</em></p>
            </div>
            <Eyebrow light center>Mentoria Mulher Inteira</Eyebrow>
            <p className="text-lg md:text-xl leading-snug mb-8" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>
              Integre quem você foi. Sustente quem você é. Geste quem deseja se tornar.
            </p>
            <div className="flex flex-col items-stretch sm:items-center gap-3">
              <Cta label="Quero começar minha travessia" />
              <Oferta light center />
            </div>
          </div>
        </section>

        <footer className="px-5 py-10 text-center" style={{ backgroundColor: C.forestDk }}>
          <p className="text-[15px] mb-1" style={{ fontFamily: serif, color: C.goldSoft }}>
            Loren Lorenço | Clínica do Vínculo e Feminino
          </p>
          <p className="text-[12px]" style={{ fontFamily: sans, color: "rgba(241,233,214,0.6)" }}>
            © {new Date().getFullYear()} · Todos os direitos reservados
          </p>
        </footer>

        {/* ─── CTA FIXO (MOBILE) ───────────────────────────────────────── */}
        <div
          className={`fixed bottom-0 left-0 right-0 z-50 p-3 lg:hidden transition-transform duration-300 ${mostrarFixo ? "translate-y-0" : "translate-y-full"}`}
          style={{ backgroundColor: C.paper, borderTop: `1px solid ${C.border}` }}
          aria-hidden={!mostrarFixo}
        >
          <a
            href={CTA_URL}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={mostrarFixo ? 0 : -1}
            onClick={(e) => { e.preventDefault(); gtagSendEvent(CTA_URL); }}
            className="flex items-center justify-between w-full min-h-[52px] px-5 py-3 rounded-sm"
            style={{ backgroundColor: C.terraBtn, color: C.cream, fontFamily: sans, fontWeight: 600 }}
          >
            <span className="text-[15px]">Quero participar da Turma {TURMA}</span>
            <span className="text-[13px] font-normal opacity-90">4x R$ 174,25 →</span>
          </a>
        </div>
      </main>
    </>
  );
};

export default MentoriaMulherInteira;
