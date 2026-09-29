/* ──────────────────────────────────────────────────────────────────────────
   MENTORIA MULHER INTEIRA — página de vendas (Turma 1)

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
  encontros:   "/images/mentoria-8-encontros.webp",
  selo:        "/images/mentoria-selo-mobile.webp",
  loren:       "/images/loren-mentoria.webp",
  lorenMobile: "/images/loren-mentoria-mobile.webp",
};

const CTA_URL = WA_GERAL;
const BASE_URL = "https://www.lorenlorenco.com.br";
const PATH = "/mentoriamulherinteira";

const SEO = {
  // 55 caracteres
  title: "Mentoria para Mulheres | Mulher Inteira · Loren Lorenço",
  // 153 caracteres
  description:
    "Mentoria para mulheres que repetem padrões emocionais e se abandonam nas relações. 2 meses, 8 encontros ao vivo e encontro individual. Vagas limitadas.",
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
    Turma 1 · Vagas limitadas · R$ 697 à vista ou 4x de R$ 174,25 sem juros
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
    t: "Você está vivendo uma dor",
    d: "Um relacionamento difícil, um conflito, um término ou uma situação que continua se repetindo. Você sabe que algo precisa mudar, mas não consegue organizar sozinha por onde começar.",
  },
  {
    t: "Sua vida funciona — mas custa caro emocionalmente",
    d: "Você trabalha, cuida, resolve e segue. Ninguém de fora percebe um problema, mas você sente o quanto se cobra, se adapta e se deixa para depois.",
  },
  {
    t: "Você chegou a um ponto de virada",
    d: "Uma fase está terminando ou uma nova está começando. E você não quer atravessar essa mudança levando os mesmos medos, vínculos e formas de se abandonar.",
  },
];

const MUDANCAS = [
  "Reconhecer seus padrões emocionais antes de agir no automático.",
  "Diferenciar o que realmente pertence a você daquilo que aprendeu a carregar.",
  "Compreender por que certas situações ativam reações tão intensas.",
  "Perceber quais formas de proteção ainda são necessárias — e quais passaram a aprisionar você.",
  "Colocar limites sem se abandonar depois pela culpa.",
  "Reconhecer seus desejos para além das expectativas e dos papéis.",
  "Fazer escolhas cada vez mais coerentes com a mulher que você é hoje.",
];

/* O verbo de cada encontro substitui a lista "Primeiro você se reconhece…"
   que antes vinha solta acima dos cards — mesma ideia, metade do espaço. */
const ENCONTROS = [
  { n: "01", icone: "espelho", passo: "Você se reconhece",
    t: "O espelho: quem sou eu?",
    d: "Identidade, persona e papéis assumidos. Quem você aprendeu a ser, quem é hoje e quem deseja se permitir ser." },
  { n: "02", icone: "broto", passo: "Reconhece o que foi ferido",
    t: "A menina que ainda caminha comigo",
    d: "Necessidades emocionais, acolhimento e desamparo, rejeição e vergonha — e as situações em que antigas feridas ainda participam da mulher adulta." },
  { n: "03", icone: "raiz", passo: "Compreende de onde veio",
    t: "Minhas raízes",
    d: "Pai, mãe, figuras de cuidado e pertencimento. O que recebi, o que carreguei e o que escolho continuar levando." },
  { n: "04", icone: "escudo", passo: "Percebe quem precisou se tornar",
    t: "A mulher que precisei me tornar",
    d: "Controle, hiperindependência, perfeccionismo e excesso de responsabilidade: o que essas proteções tornaram possível — e o preço de não conseguir mais sair delas." },
  { n: "05", icone: "lacos", passo: "Enxerga o que ainda repete",
    t: "Os caminhos que se repetem",
    d: "Padrões de vínculo, gatilhos e respostas automáticas. Reconhecer o ciclo cedo o suficiente para que uma escolha diferente possa existir." },
  { n: "06", icone: "sol", passo: "Aprende a ocupar seu lugar",
    t: "O meu lugar",
    d: "Valor pessoal, limites, culpa e posicionamento. Permanecer ao seu lado sem precisar romper consigo para preservar o vínculo com o outro." },
  { n: "07", icone: "lua", passo: "Recupera seu desejo",
    t: "A mulher que ainda deseja nascer",
    d: "Desejo, prazer, criatividade e recomeços. A pergunta deixa de ser apenas “o que aconteceu comigo?” e passa a ser “o que quero construir a partir daqui?”." },
  { n: "08", icone: "espiral", passo: "Integra todas essas partes",
    t: "O tear da Mulher Inteira",
    d: "Quem fui, quem precisei me tornar, quem sou e quem desejo gestar. O que quero continuar sustentando depois dessa travessia." },
];

const INCLUIDO = [
  "2 meses de acompanhamento",
  "8 encontros semanais, on-line e ao vivo",
  "1 encontro individual de 1 hora",
  "Mapa de Consciência Emocional",
  "Dossiê Individual da Mulher Inteira",
  "Caderno de Travessia autoral (40 páginas)",
  "Testes e exercícios entre os encontros",
  "Materiais complementares",
  "Gravações disponíveis durante a mentoria",
];

const PARTES = [
  "A menina que foi",
  "A mulher que precisou aprender a sobreviver",
  "A mulher que dá conta",
  "A mulher que sente medo",
  "A mulher que deseja",
  "A mulher que ainda está descobrindo quem quer ser",
];

/* FAQ pensado em intenção de busca: "o que é", "como funciona",
   "substitui terapia", "preciso me expor", "preciso estar em crise", "preço". */
const FAQ = [
  {
    q: "O que é a Mentoria Mulher Inteira?",
    a: "É uma mentoria para mulheres, on-line e ao vivo, conduzida pela psicanalista Loren Lorenço. Em dois meses, com um encontro individual e 8 encontros semanais em grupo, você trabalha autoconhecimento, padrões emocionais e de relacionamento, limites, identidade e autoestima.",
  },
  {
    q: "Como acontecem os encontros? Eles ficam gravados?",
    a: "São 8 encontros semanais, on-line e ao vivo, ao longo de dois meses. Antes da jornada coletiva, você tem um encontro individual de 1 hora comigo para construirmos seu ponto de partida. As gravações ficam disponíveis durante o período da mentoria.",
  },
  {
    q: "A mentoria substitui a psicoterapia?",
    a: "Não. A Mulher Inteira é uma jornada de consciência e desenvolvimento emocional em grupo, com acompanhamento individualizado. Ela não substitui a psicoterapia individual quando ela for necessária. Se você já faz terapia, pode realizar os dois processos ao mesmo tempo.",
  },
  {
    q: "Vou precisar contar minha história para o grupo?",
    a: "Não. Você não precisará compartilhar nada que não desejar. Existe um percurso coletivo, mas cada mulher o vive respeitando o próprio tempo e os próprios limites.",
  },
  {
    q: "E se eu não estiver vivendo uma crise?",
    a: "Você não precisa estar em crise. A mentoria também foi criada para mulheres que perceberam que algo precisa mudar antes que a vida precise gritar para essa mudança acontecer.",
  },
  {
    q: "Qual é o investimento?",
    a: "Na Turma 1, R$ 697 à vista ou 4x de R$ 174,25 sem juros. As vagas são limitadas para que eu consiga conhecer e acompanhar a jornada de cada participante.",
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
      availability: "https://schema.org/LimitedAvailability",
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

        {/* ─── 1. PRIMEIRA DOBRA ───────────────────────────────────────────
            Em poucos segundos: problema (H1), transformação e público
            (subtítulo), duração/formato (linha de chips) e CTA.            */}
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
                className="block text-[12px] tracking-[0.3em] uppercase mb-3"
                style={{ fontFamily: sans, fontWeight: 500, color: C.goldSoft }}
              >
                Mentoria Mulher Inteira
              </span>
              <span className="sr-only">: </span>
              <span
                className="block text-[1.9rem] sm:text-4xl xl:text-[3.3rem] leading-[1.08] tracking-tight max-w-2xl"
                style={{ fontFamily: serif, fontWeight: 500, color: C.cream }}
              >
                Pare de repetir padrões que fazem você{" "}
                <em style={{ color: C.goldSoft, fontWeight: 500 }}>se abandonar</em>{" "}
                para sustentar relações, expectativas e papéis.
              </span>
            </h1>

            <p
              className="text-base md:text-lg leading-relaxed max-w-xl mb-5"
              style={{ fontFamily: sans, color: "rgba(241,233,214,0.9)" }}
            >
              Uma mentoria para mulheres que já entenderam muito sobre si, mas ainda se deixam
              para depois. Em 2 meses, você compreende de onde vêm seus padrões emocionais,
              fortalece seus limites e constrói uma relação mais segura com quem você é.
            </p>

            <ul className="flex flex-wrap gap-2 mb-7" aria-label="Formato da mentoria">
              {["2 meses", "8 encontros semanais ao vivo", "Encontro individual", "On-line"].map((f) => (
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
              <Cta label="Quero começar minha travessia" />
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

        {/* ─── 2. O PROBLEMA ───────────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-3xl mx-auto">
            <Fio />
            <H2>
              Talvez o problema não seja que você{" "}
              <em style={{ color: C.terracota }}>não sabe o que precisa mudar.</em>
            </H2>
            <div className="space-y-5 mb-10">
              <Txt>
                Talvez você já tenha entendido muita coisa sobre si. Mas ainda se percebe repetindo
                padrões nas relações, cedendo quando gostaria de se posicionar, sentindo culpa ao
                colocar limites ou assumindo responsabilidades que não deveriam ser só suas.
              </Txt>
              <Txt>
                Talvez você seja aquela mulher que resolve, trabalha, cuida, sustenta e continua
                funcionando. Mas percebeu que aprendeu a permanecer ao lado de todo mundo —{" "}
                <strong style={{ color: C.forest, fontWeight: 600 }}>menos de si mesma.</strong>
              </Txt>
              <Txt>
                A Mentoria Mulher Inteira foi criada para mulheres que desejam compreender por que
                continuam voltando aos mesmos lugares emocionais — e começar a construir respostas
                diferentes.
              </Txt>
            </div>
            <Destaque>
              Não apenas entender sua história.{" "}
              <em style={{ color: C.terracota }}>Aprender a não continuar sendo conduzida por ela.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 3. PARA QUEM É ──────────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto">
            <Eyebrow>Para quem é a mentoria</Eyebrow>
            <H2 className="max-w-2xl">
              Você pode chegar à Mulher Inteira{" "}
              <em style={{ color: C.terracota }}>de lugares diferentes</em>
            </H2>
            <div className="grid md:grid-cols-3 gap-4 md:gap-5 mb-10">
              {MOMENTOS.map((m, i) => (
                <div
                  key={m.t}
                  className="rounded-sm px-6 py-6"
                  style={{ backgroundColor: "rgba(255,252,244,0.6)", border: `1px solid ${C.border}`, borderTop: `3px solid ${C.terracota}` }}
                >
                  <span className="block text-2xl leading-none mb-3" style={{ fontFamily: serif, color: C.gold }}>
                    0{i + 1}
                  </span>
                  <h3 className="text-[1.4rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
                    {m.t}
                  </h3>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{m.d}</p>
                </div>
              ))}
            </div>
            <Destaque center>
              Você não precisa esperar a vida desmoronar{" "}
              <em style={{ color: C.terracota }}>para começar a olhar para si.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 4. A TRANSFORMAÇÃO ──────────────────────────────────────── */}
        <section className="relative px-5 py-16 md:px-12 md:py-24" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-32 right-8 bottom-8 opacity-30" color={C.goldSoft} />
          <div className="max-w-3xl mx-auto relative">
            <Eyebrow light>A transformação</Eyebrow>
            <H2 light>
              O que começa a mudar quando você compreende{" "}
              <em style={{ color: C.goldSoft }}>o que conduz suas escolhas</em>
            </H2>
            <Txt light className="mb-6">Ao longo da jornada, você vai aprender a:</Txt>
            <ul className="space-y-3.5 mb-12">
              {MUDANCAS.map((m) => (
                <li key={m} className="flex items-start gap-3">
                  <Dot light />
                  <span className="text-base md:text-[17px] leading-relaxed" style={{ fontFamily: sans, color: C.cream }}>{m}</span>
                </li>
              ))}
            </ul>
            <div className="px-6 py-7 rounded-sm" style={{ border: `1px solid ${C.goldSoft}55`, backgroundColor: "rgba(241,233,214,0.05)" }}>
              <p className="text-[1.4rem] md:text-[1.75rem] leading-snug" style={{ fontFamily: serif, color: C.cream }}>
                Força emocional não é nunca mais sentir medo, culpa ou insegurança.{" "}
                <em style={{ color: C.goldSoft }}>É conseguir permanecer ao próprio lado mesmo quando essas emoções aparecem.</em>
              </p>
            </div>
          </div>
        </section>

        {/* ─── 5. A JORNADA — 8 ENCONTROS ──────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-10">
              <Eyebrow>A jornada · 8 encontros semanais</Eyebrow>
              <H2>8 encontros. <em style={{ color: C.terracota }}>Uma única travessia.</em></H2>
              <Txt>Os encontros não são oito temas separados. Existe uma sequência — cada um prepara o próximo.</Txt>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-14 items-start">
              {/* Card oficial — desktop (no mobile o texto do card ficaria ilegível) */}
              <div className="hidden lg:block lg:sticky lg:top-8">
                <img
                  src={IMG.encontros}
                  alt="Card da Mentoria Mulher Inteira com os oito encontros: o espelho, a menina que ainda caminha comigo, minhas raízes, a mulher que precisei me tornar, os caminhos que se repetem, o meu lugar, a mulher que ainda deseja nascer e o tear da Mulher Inteira"
                  className="w-full h-auto rounded-sm shadow-2xl"
                  width={760} height={950}
                  loading="lazy" decoding="async"
                />
              </div>

              {/* Linha do tempo com fio dourado */}
              <ol className="relative">
                <span aria-hidden="true" className="absolute left-[21px] top-3 bottom-3 w-px" style={{ backgroundColor: `${C.gold}66` }} />
                {ENCONTROS.map((e) => (
                  <li key={e.n} className="relative flex gap-4 pb-7 last:pb-0">
                    <span
                      className="relative z-10 flex items-center justify-center shrink-0 w-11 h-11 rounded-full"
                      style={{ backgroundColor: C.paper, border: `1px solid ${C.gold}99` }}
                    >
                      <Icone nome={e.icone} />
                    </span>
                    <div className="pt-0.5">
                      <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ fontFamily: sans, fontWeight: 500, color: C.terracota }}>
                        {e.n} · {e.passo}
                      </p>
                      <h3 className="text-[1.4rem] md:text-2xl leading-tight mb-1.5" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>
                        {e.t}
                      </h3>
                      <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{e.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ─── FRASE DE TRANSIÇÃO ──────────────────────────────────────── */}
        <section className="px-5 py-14 md:py-20" style={{ backgroundColor: C.forestDk }}>
          <Fio light center />
          <p className="text-[1.6rem] md:text-[2.2rem] leading-snug text-center max-w-3xl mx-auto" style={{ fontFamily: serif, color: C.cream }}>
            Ser inteira não é apagar nenhuma das mulheres que você já foi.{" "}
            <em style={{ color: C.goldSoft }}>É não deixar que apenas uma delas conduza toda a sua vida.</em>
          </p>
        </section>

        {/* ─── 6. ACOMPANHAMENTO INDIVIDUAL ────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto">
            <div className="max-w-3xl">
              <Eyebrow>Acompanhamento individual</Eyebrow>
              <H2>
                É uma jornada coletiva.{" "}
                <em style={{ color: C.terracota }}>Mas o seu processo não será anônimo.</em>
              </H2>
              <Txt className="mb-8">
                Antes dos encontros em grupo, teremos um encontro individual de 1 hora para eu
                conhecer a mulher que está chegando: sua história, seu momento atual, seus padrões
                emocionais, vínculos e os pontos que hoje mais pedem atenção. A partir dele, você recebe:
              </Txt>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 mb-8">
              {[
                ["Mapa de Consciência Emocional", "Uma leitura do seu ponto de partida e dos aspectos que precisam ser observados ao longo da jornada."],
                ["Dossiê Individual da Mulher Inteira", "Um documento com os principais pontos identificados e uma direção inicial para o seu processo."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-sm px-6 py-6" style={{ backgroundColor: "rgba(255,252,244,0.6)", border: `1px solid ${C.border}` }}>
                  <h3 className="text-[1.4rem] leading-tight mb-2" style={{ fontFamily: serif, fontWeight: 600, color: C.forest }}>{t}</h3>
                  <p className="text-[15px] leading-relaxed" style={{ fontFamily: sans, color: C.sage }}>{d}</p>
                </div>
              ))}
            </div>
            <Destaque>
              Embora atravessemos juntas os mesmos territórios,{" "}
              <em style={{ color: C.terracota }}>você sabe o que precisa observar na sua própria história.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 7. CADERNO DE TRAVESSIA — o produto materializado ───────── */}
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
                  alt="Capa do Caderno de Travessia da Mentoria Mulher Inteira: mulher de olhos fechados diante de um sol dourado, rio, montanhas e folhagens, com a frase “um lugar para registrar o que você compreende, o que você sente e o que começa a fazer diferente”"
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
              <Eyebrow light>Material autoral incluso</Eyebrow>
              <H2 light className="!mb-3">Caderno de Travessia</H2>
              <p className="text-xl md:text-2xl leading-snug mb-7" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>
                A sua jornada também terá um lugar para ser registrada.
              </p>

              <div className="flex items-start gap-5 mb-7 py-5" style={{ borderTop: `1px solid ${C.goldSoft}44`, borderBottom: `1px solid ${C.goldSoft}44` }}>
                <span className="text-6xl md:text-7xl leading-[0.85] shrink-0" style={{ fontFamily: serif, fontWeight: 500, color: C.goldSoft }}>40</span>
                <p className="text-lg md:text-xl leading-snug" style={{ fontFamily: serif, color: C.cream }}>
                  páginas para acompanhar aquilo que você começa a{" "}
                  <em style={{ color: C.goldSoft }}>perceber, compreender e fazer diferente.</em>
                </p>
              </div>

              <Txt light className="mb-6">
                Construído para os dois meses da mentoria, com espaços para reconhecer seu ponto de
                partida, observar respostas automáticas, construir recursos e registrar o que você
                deseja continuar levando consigo — até a sua próxima travessia.
              </Txt>
              <p className="text-[1.4rem] md:text-[1.75rem] leading-snug" style={{ fontFamily: serif, color: C.cream }}>
                Não é uma apostila.{" "}
                <em style={{ color: C.goldSoft }}>É o registro da sua travessia.</em>
              </p>
            </div>
          </div>
        </section>

        {/* ─── 8. O QUE ESTÁ INCLUÍDO ──────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-4xl mx-auto">
            <Eyebrow>O que está incluído</Eyebrow>
            <H2>Tudo o que acompanha <em style={{ color: C.terracota }}>sua travessia</em></H2>
            <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-3.5 mb-10">
              {INCLUIDO.map((i) => (
                <li key={i} className="flex items-start gap-3 pb-3" style={{ borderBottom: `1px solid ${C.border}` }}>
                  <Dot />
                  <span className="text-base leading-relaxed" style={{ fontFamily: sans, color: C.forest }}>{i}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-center">
              <Cta label="Quero começar minha travessia" className="w-full sm:w-auto" />
            </div>
          </div>
        </section>

        {/* ─── 9. ENTRE CONTOS E ESPELHOS ──────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={{ backgroundColor: C.forestDk }}>
          <div className="max-w-4xl mx-auto">
            <Eyebrow light>Entre Contos e Espelhos</Eyebrow>
            <H2 light>Dos contos para <em style={{ color: C.goldSoft }}>a sua própria história</em></H2>
            <Txt light className="mb-8 max-w-2xl">
              Talvez você tenha chegado até aqui pelo Entre Contos e Espelhos. Nos contos, uma imagem,
              uma personagem ou um símbolo pode fazer você reconhecer algo que já estava vivendo —
              mesmo sem saber nomear.
            </Txt>
            <div className="grid md:grid-cols-2 gap-4 mb-10">
              <div className="px-6 py-6 rounded-sm" style={{ border: "1px solid rgba(241,233,214,0.16)" }}>
                <p className="text-2xl" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>O conto oferece o espelho.</p>
              </div>
              <div className="px-6 py-6 rounded-sm" style={{ border: `1px solid ${C.goldSoft}66`, backgroundColor: "rgba(212,170,80,0.07)" }}>
                <p className="text-base leading-relaxed" style={{ fontFamily: sans, color: C.cream }}>
                  Na Mulher Inteira, começamos a olhar para a mulher que apareceu nele: sua história,
                  seus vínculos, padrões, formas de proteção, limites e desejos.
                </p>
              </div>
            </div>
            <Destaque light center>
              Nos contos você começa a se reconhecer.{" "}
              <em style={{ color: C.goldSoft }}>Na mentoria começa a travessia para trazer essas partes de volta.</em>
            </Destaque>
          </div>
        </section>

        {/* ─── 10. O CONCEITO ──────────────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-5xl mx-auto grid md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] gap-8 md:gap-14 items-center">
            <img
              src={IMG.selo}
              alt="Símbolo da Mentoria Mulher Inteira: duas metades, verde e terracota, costuradas por um fio dourado"
              className="w-[150px] md:w-full h-auto mx-auto"
              width={675} height={1108}
              loading="lazy" decoding="async"
            />
            <div>
              <Eyebrow>O conceito</Eyebrow>
              <H2>Você não precisa <em style={{ color: C.terracota }}>se tornar outra mulher.</em></H2>
              <Txt className="mb-5">
                Ser uma Mulher Inteira não significa resolver todas as suas feridas, nunca mais sentir
                medo, deixar de precisar dos outros — muito menos dar conta de tudo sozinha.
              </Txt>
              <p className="text-[1.4rem] md:text-[1.7rem] leading-snug mb-6" style={{ fontFamily: serif, color: C.forest }}>
                Inteireza é conseguir reconhecer as próprias partes{" "}
                <em style={{ color: C.terracota }}>sem precisar expulsá-las de si.</em>
              </p>
              <ul className="flex flex-wrap gap-2 mb-6">
                {PARTES.map((p) => (
                  <li key={p} className="text-[14px] px-3 py-1.5 rounded-full" style={{ fontFamily: sans, color: C.forest, border: `1px solid ${C.border}`, backgroundColor: "rgba(255,252,244,0.55)" }}>
                    {p}
                  </li>
                ))}
              </ul>
              <Txt>
                Você não precisa escolher apenas uma delas.{" "}
                <strong style={{ color: C.forest, fontWeight: 600 }}>A travessia é aprender a integrá-las.</strong>
              </Txt>
            </div>
          </div>
        </section>

        {/* ─── 11. QUEM CONDUZ ─────────────────────────────────────────── */}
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
              <H2 light>Quem conduzirá essa jornada</H2>
              <div className="space-y-4 max-w-xl">
                <Txt light>
                  <span style={{ color: C.cream }}>
                    Sou Loren Lorenço, psicanalista e psicoterapeuta, criadora da Clínica do Vínculo e
                    do Entre Contos e Espelhos.
                  </span>
                </Txt>
                <Txt light>
                  Há quase seis anos acompanho mulheres na compreensão de suas histórias, vínculos e
                  padrões emocionais, a partir de uma leitura integrativa que reúne psicanálise,
                  psicologia complexa, trauma, neurobiologia e desenvolvimento humano.
                </Txt>
                <p className="text-[1.3rem] md:text-2xl leading-snug pt-2" style={{ fontFamily: serif, color: C.cream }}>
                  Meu trabalho não é dizer a você quem deveria se tornar.{" "}
                  <em style={{ color: C.goldSoft }}>
                    É ajudá-la a compreender o que hoje conduz sua vida, para que suas escolhas deixem
                    de ser apenas respostas àquilo que um dia aconteceu.
                  </em>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 12. OFERTA ──────────────────────────────────────────────── */}
        <section id="oferta" className="px-5 py-16 md:px-12 md:py-24" style={paperBg()}>
          <div className="max-w-2xl mx-auto rounded-sm overflow-hidden" style={{ border: `1px solid ${C.border}`, backgroundColor: "rgba(255,252,244,0.7)" }}>
            <div className="px-6 py-8 text-center" style={{ backgroundColor: C.forest }}>
              <Eyebrow light center>Sua travessia · Turma 1</Eyebrow>
              <H2 light center className="!mb-4">Mentoria Mulher Inteira</H2>
              <p className="text-lg md:text-xl leading-snug" style={{ fontFamily: serif, fontStyle: "italic", color: C.goldSoft }}>
                Integre quem você foi. Sustente quem você é.<br className="hidden sm:block" /> Geste quem deseja se tornar.
              </p>
            </div>
            <div className="px-6 py-8">
              <dl className="mb-8">
                {[
                  ["Duração", "2 meses"],
                  ["Formato", "On-line e ao vivo"],
                  ["Encontros", "8 encontros semanais"],
                  ["Individual", "1 encontro de 1 hora"],
                  ["Acompanhamento", "Coletivo e individualizado"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-2.5" style={{ borderBottom: `1px solid ${C.border}` }}>
                    <dt className="text-[12px] tracking-[0.16em] uppercase" style={{ fontFamily: sans, color: C.sage }}>{k}</dt>
                    <dd className="text-base text-right" style={{ fontFamily: sans, color: C.forest }}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="text-center mb-7">
                <p className="leading-none mb-2" style={{ color: C.forest }}>
                  <span className="text-5xl md:text-6xl" style={{ fontFamily: serif, fontWeight: 500 }}>R$ 697</span>
                  <span className="text-lg ml-1" style={{ fontFamily: serif }}>à vista</span>
                </p>
                <p className="text-base" style={{ fontFamily: sans, color: C.sage }}>ou 4x de R$ 174,25 sem juros</p>
              </div>
              <div className="flex flex-col items-stretch gap-4">
                <Cta label="Quero fazer parte da primeira turma" />
                <p className="text-[14px] leading-snug text-center" style={{ fontFamily: sans, color: C.sage }}>
                  <strong style={{ color: C.forest, fontWeight: 600 }}>Vagas limitadas</strong> para que eu consiga
                  conhecer e acompanhar a jornada de cada participante.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 13. PERGUNTAS FREQUENTES ────────────────────────────────── */}
        <section className="px-5 py-16 md:px-12 md:py-24" style={paperBg(true)}>
          <div className="max-w-3xl mx-auto">
            <Fio center />
            <H2 center>Perguntas frequentes <em style={{ color: C.terracota }}>sobre a mentoria</em></H2>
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

        {/* ─── 14. ÚLTIMA DOBRA ────────────────────────────────────────── */}
        <section className="relative px-5 py-20 md:px-12 md:py-28" style={{ backgroundColor: C.forest }}>
          <Ramo className="hidden md:block w-28 left-8 top-10 opacity-25" color={C.goldSoft} />
          <div className="max-w-2xl mx-auto text-center relative">
            <Fio light center />
            <H2 light center>
              Talvez você não precise <em style={{ color: C.goldSoft }}>começar uma vida nova.</em>
            </H2>
            <Txt light className="mb-8">
              Talvez precise parar de entrar em cada nova fase carregando automaticamente as mesmas
              formas de sobreviver à anterior. Você não precisa apagar quem foi para se tornar quem
              deseja ser.
            </Txt>
            <p className="text-[1.35rem] md:text-2xl leading-snug mb-10" style={{ fontFamily: serif, color: C.cream }}>
              Pode compreender sua história. Reconhecer o que ainda conduz você. Escolher o que deseja
              continuar levando.{" "}
              <em style={{ color: C.goldSoft }}>E começar a construir outra maneira de permanecer ao seu próprio lado.</em>
            </p>
            <div className="flex flex-col items-stretch sm:items-center gap-3">
              <Cta label="Quero começar minha travessia" />
              <Oferta light center />
            </div>
          </div>
        </section>

        <footer className="px-5 py-10 text-center" style={{ backgroundColor: C.forestDk }}>
          <p className="text-[15px] mb-1" style={{ fontFamily: serif, color: C.goldSoft }}>
            Loren Lorenço · Clínica do Vínculo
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
            <span className="text-[15px]">Quero participar da Turma 1</span>
            <span className="text-[13px] font-normal opacity-90">4x R$ 174,25 →</span>
          </a>
        </div>
      </main>
    </>
  );
};

export default MentoriaMulherInteira;
