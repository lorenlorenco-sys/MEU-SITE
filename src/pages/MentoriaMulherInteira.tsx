/* ──────────────────────────────────────────────────────────────────────────
   MENTORIA MULHER INTEIRA — página de vendas (vendida por turmas) · copy v2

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
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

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
    "Mentoria para mulheres: 2 meses, 8 encontros ao vivo e jornada individualizada de autoconhecimento e força emocional. Turma 2 a partir de 15/01/2027.",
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
  dossie:     <><path d="M6 3h9l3 3v15H6z" /><path d="M9 11h6M9 14.5h6M9 18h3.5" /></>,
  caderno:    <><path d="M6 3.5h12v17H6z" /><path d="M9.5 3.5v17M12.5 8h3M12.5 11h3" /></>,
  biblioteca: <><path d="M5 20V5M10 20V5M15 20V8M19 19.5l-2-11" /></>,
  aovivo:     <><rect x="3.5" y="6" width="17" height="11" rx="1.5" /><path d="M9 20.5h6M12 17v3.5" /></>,
  vivencias:  <><path d="M12 3c-3.5 3.5-3.5 8 0 10.5 3.5-2.5 3.5-7 0-10.5z" /><path d="M6 21c1.5-4.5 10.5-4.5 12 0" /></>,
  testes:     <><circle cx="12" cy="12" r="8.5" /><path d="M8 12.5l3 3 5-6" /></>,
  grupo:      <><circle cx="9" cy="9.5" r="3" /><circle cx="16.5" cy="10.5" r="2.3" /><path d="M3.5 19c.8-4.2 8-4.2 9 0M13.5 18.5c.6-3 5.5-3 6.5 0" /></>,
};

const Icone = ({ nome, light = false }: { nome: string; light?: boolean }) => (
  <svg
    aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none"
    stroke={light ? C.goldSoft : C.gold} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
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
    Turma {TURMA} — Início previsto: 15 de janeiro de 2027.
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
/*  CONTEÚDO — nova copy (Turma 2)                                            */
/* ══════════════════════════════════════════════════════════════════════════ */

const PARA_QUEM = [
  "Reconhece padrões emocionais que se repetem, mas encontra dificuldade em transformá-los.",
  "Sustenta muitas responsabilidades, mas deseja voltar a ter espaço para si.",
  "Tem dificuldade de reconhecer seu valor, ocupar espaços ou sustentar suas escolhas.",
  "Deseja construir vínculos sem precisar se abandonar.",
  "Está vivendo um ponto de virada, uma transição ou um recomeço.",
  "Já percorreu um caminho de autoconhecimento, mas deseja aprofundar sua jornada.",
  "Sente que existem outras dimensões de si mesma que gostaria de viver.",
];

const INTEGRAR = [
  "Ser forte e vulnerável.",
  "Amar sem se abandonar.",
  "Cuidar e permitir-se ser cuidada.",
  "Desejar e sustentar suas escolhas.",
  "Honrar suas raízes sem precisar repetir seus destinos.",
];

const MOVIMENTOS = [
  {
    k: "Reconhecer",
    t: "Integre quem você foi.",
    d: "Compreenda sua história, suas feridas, suas raízes e as identidades que construiu ao longo da vida.",
  },
  {
    k: "Sustentar",
    t: "Sustente quem você é.",
    d: "Fortaleça sua estrutura emocional, sua autonomia e sua capacidade de se posicionar diante da vida.",
  },
  {
    k: "Gestar",
    t: "Geste quem deseja se tornar.",
    d: "Reconecte-se com seus desejos, sua criatividade e sua capacidade de construir novas possibilidades de existência.",
  },
];

const ENCONTROS = [
  { n: "01", icone: "espelho", t: "O Espelho",
    sub: "Identidade, papéis e as mulheres que me habitam.",
    d: "Reconheça as diferentes versões de si mesma e descubra quem você é para além dos papéis que aprendeu a desempenhar." },
  { n: "02", icone: "broto", t: "A Criança Ferida",
    sub: "Feridas emocionais e primeiras experiências de vínculo.",
    d: "Compreenda como suas experiências da infância podem influenciar suas emoções, relacionamentos e escolhas na vida adulta." },
  { n: "03", icone: "raiz", t: "Raízes",
    sub: "Pertencimento, ancestralidade e histórias herdadas.",
    d: "Investigue os padrões familiares, as lealdades invisíveis e os lugares que aprendeu a ocupar." },
  { n: "04", icone: "escudo", t: "A Mulher que Precisei me Tornar",
    sub: "Identidade e mecanismos de proteção.",
    d: "Reconheça as estratégias que um dia foram necessárias para atravessar sua história e que hoje podem limitar suas possibilidades." },
  { n: "05", icone: "lacos", t: "O Feminino em Mim",
    sub: "A força da mãe e a capacidade de receber.",
    d: "Um mergulho no feminino para além da aparência: presença, sensibilidade, receptividade, corpo, criatividade e conexão com a linhagem feminina." },
  { n: "06", icone: "sol", t: "O Masculino em Mim",
    sub: "A força do pai e a capacidade de sustentar.",
    d: "Explore o masculino interno como dimensão simbólica de direção, ação, proteção, limites, autonomia e posicionamento." },
  { n: "07", icone: "lua", t: "A Vida que Ainda Não Vivi",
    sub: "Desejo, prosperidade e a coragem de ser inacabada.",
    d: "Amplie suas possibilidades na relação com o trabalho, o dinheiro, a realização e a liberdade de experimentar novas formas de existir." },
  { n: "08", icone: "espiral", t: "Mulher Inteira",
    sub: "Integração e continuidade da travessia.",
    d: "Integre as descobertas realizadas ao longo da jornada e fortaleça seu compromisso com a mulher que deseja se tornar." },
];

const RECEBE = [
  { k: "dossie", t: "Dossiê Individual Personalizado",
    d: "Um mapa de autoconhecimento, elaborado a partir do seu Teste de Feridas Emocionais, para compreender seu ponto de partida e direcionar sua jornada." },
  { k: "caderno", t: "Caderno da Travessia",
    d: "Um material autoral para registrar descobertas, reflexões, exercícios e os movimentos da sua transformação." },
  { k: "biblioteca", t: "Biblioteca da Travessia",
    d: "Oito apostilas exclusivas de aprofundamento, com fundamentos, conceitos e reflexões complementares de cada encontro." },
  { k: "aovivo", t: "Oito encontros ao vivo",
    d: "Encontros de aprofundamento emocional, aprendizado e construção coletiva, com acesso às gravações." },
  { k: "vivencias", t: "Vivências simbólicas",
    d: "Contos, meditações, visualizações e experiências que convidam você a acessar diferentes dimensões da sua vida interior." },
  { k: "testes", t: "Testes e exercícios de integração",
    d: "Recursos de autoconhecimento para levar as descobertas dos encontros à sua vida cotidiana." },
  { k: "grupo", t: "Grupo exclusivo de acompanhamento",
    d: "Um espaço de orientações, compartilhamentos e continuidade da sua jornada." },
];

/* Depoimentos reais da primeira turma.
   Para incluir um novo depoimento autorizado, basta acrescentar um item aqui:
   { texto: ["parágrafo 1", "parágrafo 2"], autora: "Nome", detalhe: "Mentorada · Turma 1" } */
const DEPOIMENTOS: { texto: string[]; autora: string; detalhe: string }[] = [
  {
    texto: [
      "Mentoria necessária, comecei com muitos medos, culpas, dúvidas, ansiedades, inseguranças em alguns pontos da minha vida, hoje algumas das coisas já estão com resoluções bem avançadas, direcionadas e eu me sinto mais tranquila.",
      "Semana passada conversei com uma amiga rapidamente e falei pra ela algumas coisas que a fizeram chorar um pouco e ela terminou dizendo: muito obrigada por tuas palavras, era tudo o que eu precisava ouvir nesse momento.",
      "Quando nos curamos significa que aprendemos algo e então podemos também passar ensinamentos, não significa que sirva para o outro mas algo sempre ecoa, e fica marinando no pensamento.",
      "Esses encontros fazem a gente se enxergar através do outro e ver que todos os problemas são parecidos e nós que damos a significância que queremos.",
      "Nunca esqueçamos de nós mesmas, pois cada uma recebe sua vida para dela cuidar e com o que transborda podemos dividir com os demais.",
      "O céu que vemos é através dos nossos olhos, façamos ele ser sempre bonito.",
      "Amei tudo até agora. Muito grata por cada palavra da querida Loren.",
    ],
    autora: "Alessandra",
    detalhe: "Mentorada · Turma 1",
  },
  {
    texto: [
      "E a mentoria tem me ajudado justamente a mudar esse olhar.",
      "Tenho visto coisas maravilhosas acontecerem: oportunidades de publicidade e divulgação surgindo, mais clientes procurando meu trabalho com maquiagem e, principalmente, tenho me sentido livre para criar.",
      "Eu reconheço minhas habilidades. Sei que sou uma ótima maquiadora e também reconheço minha capacidade de influenciar e me comunicar com outras mulheres através das redes sociais. São ferramentas que já tenho, mas, por estar tão angustiada com o futuro, eu não estava conseguindo enxergar e aproveitar da maneira que poderia.",
      "Hoje, assistindo à aula, mesmo não tendo conseguido estar com vocês presencialmente, senti uma gratidão enorme. Uma gratidão por poder criar, por ter tempo para desenvolver minhas ideias e por estar vivendo um momento em que tenho liberdade para fazer isso.",
      "E reconhecer isso foi muito importante para mim.",
      "Percebi que talvez eu tivesse aprendido a importância do sentir lá atrás, principalmente em relação ao emagrecimento, à alimentação e à minha relação comigo mesma, mas, em algum momento, deixei de aplicar esse mesmo princípio à minha vida profissional.",
      "Esqueci de sentir onde estou hoje, quem sou hoje, quais ferramentas tenho hoje e quais movimentos posso fazer a partir da realidade que vivo agora.",
      "Às vezes, ficamos tão preocupadas com o futuro que esquecemos de reconhecer as possibilidades que já existem no nosso presente.",
      "Por isso, quis compartilhar essa experiência com vocês. Porque hoje entendi, mais uma vez, a importância do sentir.",
      "E, Loren, quero deixar registrada minha gratidão por você e por esse trabalho que estamos construindo juntas. Tem feito muito sentido para mim, e estou muito feliz por estar vivendo esse processo e por tudo o que ele tem despertado em mim.",
      "Obrigada!",
    ],
    autora: "Mentorada",
    detalhe: "Turma 1",
  },
  {
    texto: [
      "Foi mais um momento ontem, que eu percebi a importância de ter uma excursão para dentro. Foi incrível, grandes fichas caindo ou downloads, para os meus novos.",
      "Seguimos juntas na jornada dos contos e mentoria.",
    ],
    autora: "Sandra Silva",
    detalhe: "Mentorada · São Paulo",
  },
  {
    texto: [
      "Obrigada! Suas questões de retorno são sempre ótimas! Tenho outras perguntas que fui anotando e vou compartilhar com vc oportunamente pois essa mentoria é preciosa para nos mover.",
    ],
    autora: "Mentorada",
    detalhe: "Turma 1",
  },
];

const CHECKLIST = [
  "2 meses de mentoria.",
  "8 encontros semanais on-line e ao vivo.",
  "Teste de Feridas Emocionais.",
  "Dossiê Individual Personalizado.",
  "Caderno da Travessia.",
  "Biblioteca da Travessia — 8 apostilas exclusivas.",
  "Vivências simbólicas.",
  "Testes e exercícios de integração.",
  "Acesso às gravações.",
  "Grupo exclusivo de acompanhamento.",
];

const FAQ = [
  {
    q: "Preciso já ter feito terapia para participar?",
    a: "Não. A mentoria acolhe mulheres em diferentes momentos de autoconhecimento.",
  },
  {
    q: "E se eu não conseguir participar ao vivo?",
    a: "Você poderá acompanhar pelas gravações e terá acesso aos materiais complementares.",
  },
  {
    q: "Preciso compartilhar minhas experiências pessoais?",
    a: "Não. Sua singularidade, seu ritmo e seus limites serão respeitados.",
  },
  {
    q: "Preciso participar do Entre Contos & Espelhos ou conhecer o livro Mulheres que Correm com os Lobos?",
    a: "Não. A mentoria é uma experiência independente e não exige leituras ou conhecimentos prévios.",
  },
  {
    q: "A mentoria substitui a psicoterapia?",
    a: "Não. É uma jornada de autoconhecimento e desenvolvimento emocional que pode complementar, mas não substitui, o acompanhamento psicoterapêutico. Os testes e o dossiê possuem finalidade reflexiva, não diagnóstica.",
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
      jobTitle: "Psicoterapeuta",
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
      startDate: "2027-01-15",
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
/*  COMPONENTES DA PÁGINA                                                     */
/* ══════════════════════════════════════════════════════════════════════════ */

/* Card de encontro: no desktop fica sempre aberto (2 colunas); no mobile é
   compacto e expansível. O estado é React (não <details>) para a descrição
   continuar visível no desktop e no HTML pré-renderizado. */
const EncontroCard = ({ e }: { e: (typeof ENCONTROS)[number] }) => {
  const [aberto, setAberto] = useState(false);
  const id = `encontro-${e.n}`;
  return (
    <li
      className="rounded-sm"
      style={{ backgroundColor: "rgba(255,252,244,0.6)", border: `1px solid ${aberto ? C.gold : C.border}` }}
    >
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
        className="w-full flex items-start gap-4 p-5 text-left md:cursor-default md:pointer-events-none"
      >
        <span
          className="flex items-center justify-center shrink-0 w-11 h-11 rounded-full"
          style={{ backgroundColor: C.paper, border: "1px solid hsl(36 48% 38% / 0.6)" }}
        >
          <Icone nome={e.icone} />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[11px] tracking-[0.2em] uppercase mb-1" style={{ fontFamily: sans, fontWeight: 500, color: C.terracota }}>
            Encontro {e.n}
          </span>
          <span className="block text-[1.35rem] leading-tight" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
            {e.t}
          </span>
          <span className="block text-[15px] leading-snug italic mt-1" style={{ fontFamily: serif, color: C.terracota }}>
            {e.sub}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`md:hidden shrink-0 text-2xl leading-none transition-transform duration-200 ${aberto ? "rotate-45" : ""}`}
          style={{ color: C.terracota, fontFamily: sans, fontWeight: 300 }}
        >+</span>
      </button>
      <p
        id={id}
        className={`${aberto ? "block" : "hidden"} md:block px-5 pb-5 md:pl-[84px] text-[15px] leading-relaxed`}
        style={{ fontFamily: sans, color: C.sage }}
      >
        {e.d}
      </p>
    </li>
  );
};

/* Depoimento: texto recortado com "Ler depoimento completo" quando é longo. */
const DepoimentoCard = ({ d }: { d: (typeof DEPOIMENTOS)[number] }) => {
  const [aberto, setAberto] = useState(false);
  const longo = d.texto.join(" ").length > 320;
  return (
    <figure
      className="h-full flex flex-col rounded-sm px-6 py-7"
      style={{ border: "1px solid hsl(38 46% 72% / 0.35)", backgroundColor: "rgba(241,233,214,0.05)" }}
    >
      <span aria-hidden="true" className="block text-6xl leading-[0.6] mb-4" style={{ fontFamily: serif, color: C.goldSoft }}>“</span>
      <blockquote
        className={`space-y-3 text-[15px] leading-relaxed ${longo && !aberto ? "max-h-[13.5rem] overflow-hidden" : ""}`}
        style={{
          fontFamily: sans,
          color: "rgba(241,233,214,0.9)",
          ...(longo && !aberto
            ? { WebkitMaskImage: "linear-gradient(180deg,#000 70%,transparent)", maskImage: "linear-gradient(180deg,#000 70%,transparent)" }
            : {}),
        }}
      >
        {d.texto.map((p) => <p key={p}>{p}</p>)}
      </blockquote>
      {longo && (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="self-start mt-3 text-[14px] underline underline-offset-4"
          style={{ fontFamily: sans, fontWeight: 500, color: C.goldSoft }}
        >
          {aberto ? "Mostrar menos" : "Ler depoimento completo"}
        </button>
      )}
      <figcaption className="mt-auto pt-6">
        <span className="block text-xl" style={{ fontFamily: serif, color: C.cream }}>{d.autora}</span>
        <span className="block text-[12px] tracking-[0.14em] uppercase" style={{ fontFamily: sans, color: C.goldSoft }}>{d.detalhe}</span>
      </figcaption>
    </figure>
  );
};

const Depoimentos = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [atual, setAtual] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sel = () => setAtual(api.selectedScrollSnap());
    sel();
    api.on("select", sel);
    return () => { api.off("select", sel); };
  }, [api]);

  const seta = "flex items-center justify-center w-11 h-11 rounded-full transition-colors hover:bg-[hsl(38_46%_72%)] hover:text-[hsl(163_50%_10%)]";
  return (
    <Carousel setApi={setApi} opts={{ align: "start", loop: false }} className="w-full">
      <CarouselContent className="-ml-4 items-stretch">
        {DEPOIMENTOS.map((d, i) => (
          <CarouselItem key={i} className="pl-4 basis-[92%] md:basis-1/2 lg:basis-[38%]">
            <DepoimentoCard d={d} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex items-center justify-center gap-4 mt-8">
        <button type="button" aria-label="Depoimento anterior" onClick={() => api?.scrollPrev()} className={seta} style={{ border: `1px solid ${C.goldSoft}`, color: C.goldSoft }}>←</button>
        <div className="flex gap-2" aria-hidden="true">
          {DEPOIMENTOS.map((_, i) => (
            <span
              key={i}
              className="h-2 rounded-full transition-all"
              style={{ width: i === atual ? 22 : 8, backgroundColor: i === atual ? C.goldSoft : "hsl(38 46% 72% / 0.35)" }}
            />
          ))}
        </div>
        <button type="button" aria-label="Próximo depoimento" onClick={() => api?.scrollNext()} className={seta} style={{ border: `1px solid ${C.goldSoft}`, color: C.goldSoft }}>→</button>
      </div>
    </Carousel>
  );
};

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

        {/* ─── 01 · PRIMEIRA DOBRA ─────────────────────────────────────── */}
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
                Talvez você tenha aprendido a ser forte, a cuidar, a realizar e a sustentar muitas
                coisas. Todas essas mulheres fazem parte da sua história.
              </p>
              <p>
                Mas existem também dimensões de você que ainda não foram descobertas, desejos que ainda
                não ganharam espaço e possibilidades de vida que ainda não foram experimentadas.
              </p>
              <p>
                Uma jornada de autoconhecimento e amadurecimento emocional para mulheres que desejam
                compreender sua história, integrar suas diferentes dimensões e construir a vida que
                desejam viver.
              </p>
            </div>

            <p className="lg:hidden text-xl leading-snug italic mb-5" style={{ fontFamily: serif, color: C.goldSoft }}>
              Integre quem você foi.<br />Sustente quem você é.<br />Geste quem deseja se tornar.
            </p>

            <ul className="flex flex-wrap gap-2 mb-7" aria-label="Formato da mentoria">
              {["2 meses", "8 encontros ao vivo", "Jornada individualizada"].map((f) => (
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
              <Cta label="Quero iniciar minha travessia" />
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
              Integre quem você foi.<br />
              Sustente quem você é.<br />
              <span style={{ color: C.terracota }}>Geste quem deseja se tornar.</span>
            </p>
          </div>
        </section>

        {/* ─── 02 · PARA QUEM É ────────────────────────────────────────── */}
        <section className="px-5 py-14 md:px-12 md:py-20" style={paperBg()}>
          <div className="max-w-5xl mx-auto">
            <Fio />
            <H2 className="max-w-3xl">O que trouxe você <em style={{ color: C.terracota }}>até aqui?</em></H2>
            <Txt className="mb-6 max-w-3xl">
              Nem toda mulher busca autoconhecimento porque sua vida está desmoronando. Algumas chegam
              pela dor. Outras, pelo desejo de descobrir o que ainda podem viver.
            </Txt>
            <Txt className="mb-5">
              <strong style={{ color: C.forest, fontWeight: 600 }}>Esta mentoria é para você que:</strong>
            </Txt>
            <ul className="grid md:grid-cols-2 gap-3 mb-10">
              {PARA_QUEM.map((p) => (
                <li key={p} className="flex items-start gap-3 rounded-sm px-5 py-4" style={card}>
                  <Dot />
                  <span className="text-base leading-relaxed" style={{ fontFamily: sans, color: C.forest }}>{p}</span>
                </li>
              ))}
            </ul>
            <Destaque center>Você não precisa esperar que a vida desmorone para desejar vivê-la de outra maneira.</Destaque>
          </div>
        </section>

        {/* ─── 03 · O CONCEITO ─────────────────────────────────────────── */}
        <section className="px-5 py-14 md:px-12 md:py-20" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto grid md:grid-cols-[200px_1fr] lg:grid-cols-[250px_1fr] gap-8 md:gap-14 items-center">
            <img
              src={IMG.selo}
              alt="Símbolo da Mentoria Mulher Inteira: duas metades, verde e terracota, costuradas por um fio dourado"
              className="w-[130px] md:w-full h-auto mx-auto"
              width={675} height={1108}
              loading="lazy" decoding="async"
            />
            <div>
              <Eyebrow>O conceito</Eyebrow>
              <H2>O que significa ser uma <em style={{ color: C.terracota }}>Mulher Inteira?</em></H2>
              <p className="text-[1.5rem] md:text-[1.9rem] leading-snug mb-4 italic" style={{ fontFamily: serif, color: C.terracota }}>
                Ser inteira não significa estar terminada.
              </p>
              <Txt className="mb-4">É integrar as diferentes dimensões que habitam você.</Txt>
              <ul className="space-y-2 mb-6">
                {INTEGRAR.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <Dot />
                    <span className="text-[1.15rem] md:text-[1.3rem] leading-snug" style={{ fontFamily: serif, color: C.forest }}>{p}</span>
                  </li>
                ))}
              </ul>
              <Txt>Uma Mulher Inteira reconhece sua história sem permitir que ela seja sua única possibilidade de existência.</Txt>
            </div>
          </div>
        </section>

        {/* ─── 04 · A TRAVESSIA ────────────────────────────────────────── */}
        <section className="relative px-5 py-14 md:px-12 md:py-20" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-32 right-8 bottom-8 opacity-30" color={C.goldSoft} />
          <div className="max-w-5xl mx-auto relative">
            <Eyebrow light>A travessia</Eyebrow>
            <H2 light className="max-w-3xl">Três movimentos. <em style={{ color: C.goldSoft }}>Uma travessia.</em></H2>
            <div className="grid md:grid-cols-3 gap-4 md:gap-5 my-8">
              {MOVIMENTOS.map((m) => (
                <div
                  key={m.k}
                  className="rounded-sm px-6 py-7"
                  style={{ border: `1px solid ${C.goldSoft}55`, backgroundColor: "rgba(241,233,214,0.05)" }}
                >
                  <p className="text-[12px] tracking-[0.28em] uppercase mb-3" style={{ fontFamily: sans, fontWeight: 600, color: C.goldSoft }}>{m.k}</p>
                  <h3 className="text-[1.5rem] leading-tight mb-3 italic" style={{ fontFamily: serif, fontWeight: 500, color: C.cream }}>{m.t}</h3>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: "rgba(241,233,214,0.86)" }}>{m.d}</p>
                </div>
              ))}
            </div>
            <Cta label="Quero viver essa travessia" className="w-full sm:w-auto" />
          </div>
        </section>

        {/* ─── 05 · OS OITO ENCONTROS ──────────────────────────────────── */}
        <section className="px-5 py-14 md:px-12 md:py-20" style={paperBg()}>
          <div className="max-w-5xl mx-auto">
            <Eyebrow>Os oito encontros</Eyebrow>
            <H2 className="max-w-3xl">Oito encontros. <em style={{ color: C.terracota }}>Oito mergulhos em si mesma.</em></H2>
            <Txt className="mb-8 max-w-2xl">Uma jornada progressiva de reconhecimento, integração e amadurecimento emocional.</Txt>
            <ol className="grid md:grid-cols-2 gap-3 md:gap-4 items-start">
              {ENCONTROS.map((e) => <EncontroCard key={e.n} e={e} />)}
            </ol>
          </div>
        </section>

        {/* ─── 06 · MUITO ALÉM DE OITO ENCONTROS ───────────────────────── */}
        <section className="relative px-5 py-14 md:px-12 md:py-20" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto">
            <Fio center />
            <Eyebrow center>O que você recebe</Eyebrow>
            <H2 center className="max-w-3xl">Muito além de <em style={{ color: C.terracota }}>oito encontros.</em></H2>
            <Txt className="text-center mx-auto max-w-2xl mb-10">
              Uma experiência cuidadosamente construída para acompanhar você antes, durante e entre os encontros.
            </Txt>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-3 md:gap-4 mb-10">
              {/* Dossiê — destaque em verde */}
              <div className="md:col-span-3 rounded-sm px-6 py-7" style={{ backgroundColor: C.forest, border: `1px solid ${C.forest}` }}>
                <span className="block mb-4"><Icone nome="dossie" light /></span>
                <h3 className="text-[1.45rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.cream }}>{RECEBE[0].t}</h3>
                <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: "rgba(241,233,214,0.86)" }}>{RECEBE[0].d}</p>
              </div>

              {/* Caderno — com a capa real */}
              <div className="md:col-span-3 rounded-sm px-6 py-6 flex items-center gap-5" style={card}>
                <div className="flex-1 min-w-0">
                  <span className="block mb-3"><Icone nome="caderno" /></span>
                  <h3 className="text-[1.45rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{RECEBE[1].t}</h3>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{RECEBE[1].d}</p>
                </div>
                <img
                  src={IMG.capaMobile}
                  alt="Capa do Caderno de Travessia da Mentoria Mulher Inteira: mulher de olhos fechados diante de um sol dourado, rio, montanhas e folhagens"
                  className="w-[96px] sm:w-[120px] h-auto shrink-0 rounded-[3px]"
                  style={{ boxShadow: "0 18px 36px -14px rgba(0,0,0,0.5)" }}
                  width={640} height={904}
                  loading="lazy" decoding="async"
                />
              </div>

              {/* Biblioteca */}
              <div className="md:col-span-4 rounded-sm px-6 py-6" style={card}>
                <span className="block mb-3"><Icone nome="biblioteca" /></span>
                <h3 className="text-[1.45rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{RECEBE[2].t}</h3>
                <p className="text-[15px] leading-relaxed mb-4" style={{ fontFamily: sans, color: C.sage }}>{RECEBE[2].d}</p>
                <div className="flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span
                      key={i}
                      className="flex-1 max-w-[34px] py-1.5 text-center text-[13px] rounded-[2px]"
                      style={{ fontFamily: serif, color: C.goldSoft, backgroundColor: C.forest }}
                    >
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>

              {/* Encontros ao vivo */}
              <div className="md:col-span-2 rounded-sm px-6 py-6" style={card}>
                <span className="block mb-3"><Icone nome="aovivo" /></span>
                <h3 className="text-[1.35rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{RECEBE[3].t}</h3>
                <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{RECEBE[3].d}</p>
              </div>

              {RECEBE.slice(4).map((r) => (
                <div key={r.k} className="md:col-span-2 rounded-sm px-6 py-6" style={card}>
                  <span className="block mb-3"><Icone nome={r.k} /></span>
                  <h3 className="text-[1.35rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{r.t}</h3>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{r.d}</p>
                </div>
              ))}
            </div>

            <Destaque center>Uma experiência de dois meses. Um repertório para levar consigo muito além deles.</Destaque>
          </div>
        </section>

        {/* ─── 07 · DEPOIMENTOS ────────────────────────────────────────── */}
        <section className="px-5 py-14 md:px-12 md:py-20" style={{ backgroundColor: C.forestDk }}>
          <div className="max-w-6xl mx-auto">
            <Eyebrow light>Depoimentos</Eyebrow>
            <H2 light className="max-w-3xl">Mulheres que já viveram <em style={{ color: C.goldSoft }}>essa travessia.</em></H2>
            <Txt light className="mb-8 max-w-2xl">
              Histórias reais de mulheres que se permitiram olhar para si, ampliar sua consciência e
              experimentar novas formas de existir.
            </Txt>
            <Depoimentos />
          </div>
        </section>

        {/* ─── 08 · SOBRE MIM ──────────────────────────────────────────── */}
        <section style={{ backgroundColor: C.forest }}>
          <div className="flex flex-col lg:flex-row lg:items-stretch">
            <div className="lg:w-[40%]">
              <picture>
                <source media="(min-width: 1024px)" srcSet={IMG.loren} />
                <img
                  src={IMG.lorenMobile}
                  alt="Loren Lorenço, psicoterapeuta, mentora e criadora da Mentoria Mulher Inteira"
                  className="w-full h-full object-cover object-[center_20%] max-h-[52vh] lg:max-h-none"
                  width={520} height={781}
                  loading="lazy" decoding="async"
                />
              </picture>
            </div>
            <div className="lg:w-[60%] flex flex-col justify-center px-5 py-12 md:px-12 lg:px-14 lg:py-16">
              <Eyebrow light>Sobre mim</Eyebrow>
              <H2 light className="!mb-2">Quem caminhará <em style={{ color: C.goldSoft }}>com você?</em></H2>
              <p className="text-2xl md:text-3xl mb-1" style={{ fontFamily: serif, color: C.cream }}>Loren Lorenço</p>
              <p className="text-[12px] tracking-[0.2em] uppercase mb-6" style={{ fontFamily: sans, fontWeight: 500, color: C.goldSoft }}>
                Psicoterapeuta · Mentora · Facilitadora de grupos
              </p>
              <div className="space-y-4 max-w-xl">
                <Txt light>
                  Criadora da Mentoria Mulher Inteira, da Clínica do Vínculo e Feminino e do projeto Entre
                  Contos &amp; Espelhos.
                </Txt>
                <Txt light>
                  Meu trabalho é dedicado à compreensão da estrutura emocional, da identidade feminina e
                  dos padrões de vínculo que construímos ao longo da vida.
                </Txt>
                <Txt light>
                  Integro referenciais da psicanálise, da psicologia analítica junguiana, da abordagem
                  sistêmica, da neurobiologia do trauma e do desenvolvimento humano.
                </Txt>
                <Txt light>
                  Acredito que o autoconhecimento não termina quando compreendemos nossas feridas. Ele se
                  expande quando descobrimos o que podemos construir a partir dessa compreensão.
                </Txt>
                <p className="text-[1.6rem] md:text-3xl leading-snug pt-2 italic" style={{ fontFamily: serif, color: C.goldSoft }}>
                  Feminino é dentro.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 09 · INVESTIMENTO ───────────────────────────────────────── */}
        <section id="oferta" className="px-5 py-14 md:px-12 md:py-20" style={paperBg()}>
          <div className="max-w-4xl mx-auto">
            <H2 center>Sua próxima travessia <em style={{ color: C.terracota }}>começa aqui.</em></H2>
            <div className="mt-8 rounded-sm overflow-hidden grid md:grid-cols-[1.15fr_0.85fr]" style={{ border: `1px solid ${C.border}`, backgroundColor: "rgba(255,252,244,0.7)" }}>
              <div className="px-6 py-8 md:px-8">
                <p className="text-[12px] tracking-[0.2em] uppercase mb-1" style={{ fontFamily: sans, fontWeight: 600, color: C.terracota }}>
                  Mentoria Mulher Inteira — Turma {TURMA}
                </p>
                <p className="text-[15px] mb-5" style={{ fontFamily: sans, color: C.sage }}>Início previsto: 15 de janeiro de 2027.</p>
                <ul className="space-y-2.5">
                  {CHECKLIST.map((i) => (
                    <li key={i} className="flex items-start gap-3">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0 mt-[3px]" stroke={C.terracota} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3.5 9.5l3.5 3.5 7.5-8" />
                      </svg>
                      <span className="text-[15.5px] leading-snug" style={{ fontFamily: sans, color: C.forest }}>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="px-6 py-8 md:px-8 flex flex-col justify-center text-center" style={{ backgroundColor: C.forest }}>
                <p className="text-[12px] tracking-[0.24em] uppercase mb-3" style={{ fontFamily: sans, color: C.goldSoft }}>Investimento</p>
                <p className="leading-none mb-2" style={{ color: C.cream }}>
                  <span className="text-5xl md:text-6xl" style={{ fontFamily: serif, fontWeight: 500 }}>R$ 697,00</span>
                </p>
                <p className="text-lg mb-1" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>à vista</p>
                <p className="text-[15px] mb-6" style={{ fontFamily: sans, color: "rgba(241,233,214,0.86)" }}>
                  ou <strong style={{ color: C.cream, fontWeight: 600 }}>4x de R$ 174,25 sem juros</strong>
                </p>
                <Cta label="Quero fazer parte da Mulher Inteira" className="w-full" />
                <p className="text-[13px] leading-snug mt-4 italic" style={{ fontFamily: sans, color: "rgba(241,233,214,0.72)" }}>
                  Vagas limitadas para preservar a qualidade da experiência e do acompanhamento.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 10 · PERGUNTAS FREQUENTES ───────────────────────────────── */}
        <section className="px-5 py-14 md:px-12 md:py-20" style={paperBg(true)}>
          <div className="max-w-3xl mx-auto">
            <Eyebrow center>Perguntas frequentes</Eyebrow>
            <div className="space-y-3 mt-6">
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

        {/* ─── 11 · ENCERRAMENTO ───────────────────────────────────────── */}
        <section className="relative px-5 py-16 md:px-12 md:py-24" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-28 left-8 top-10 opacity-25" color={C.goldSoft} />
          <div className="max-w-2xl mx-auto text-center relative">
            <Fio light center />
            <H2 light center>
              Existem dimensões de você que ainda não tiveram{" "}
              <em style={{ color: C.goldSoft }}>a oportunidade de existir.</em>
            </H2>
            <div className="space-y-2 mb-6">
              <Txt light>Você não precisa apagar sua história para escrever novos capítulos.</Txt>
              <Txt light>E não precisa estar pronta para começar.</Txt>
            </div>
            <p className="text-[1.4rem] md:text-2xl leading-snug mb-8 italic" style={{ fontFamily: serif, color: C.goldSoft }}>
              Ser inteira é continuar se tornando sem se abandonar pelo caminho.
            </p>
            <Eyebrow light center>Mentoria Mulher Inteira</Eyebrow>
            <p className="text-lg md:text-xl leading-snug mb-8" style={{ fontFamily: serif, color: C.cream }}>
              Integre quem você foi.<br />Sustente quem você é.<br />Geste quem deseja se tornar.
            </p>
            <Cta label="Quero iniciar minha travessia" />
          </div>
        </section>

        <footer className="px-5 py-10 text-center" style={{ backgroundColor: C.forestDk }}>
          <p className="text-[15px] mb-1" style={{ fontFamily: serif, color: C.goldSoft }}>
            Loren Lorenço | Clínica do Vínculo e Feminino
          </p>
          <p className="text-[12px]" style={{ fontFamily: sans, color: "rgba(241,233,214,0.6)" }}>
            © Todos os direitos reservados.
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
            <span className="text-[15px]">Quero fazer parte da Mulher Inteira</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </main>
    </>
  );
};

export default MentoriaMulherInteira;
