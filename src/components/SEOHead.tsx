import { useEffect } from "react";

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
}

const SEOHead = ({
  title = "Loren Lorenço | Clínica de Individuação e Vínculos",
  description = "Psicoterapia e Mentoria integrativa para mulheres. Foco em estrutura interna, vínculos e autonomia emocional. Para quem busca mudança real de direção, não apenas alívio sintomático.",
  canonicalPath = "",
  ogImage = "/og-image.jpg"
}: SEOHeadProps) => {
  const baseUrl = "https://www.lorenlorenco.com.br";
  const fullUrl = `${baseUrl}${canonicalPath}`;
  const fullOgImage = ogImage.startsWith("http") ? ogImage : `${baseUrl}${ogImage}`;

  // Durante a pré-renderização (Node, sem window) o useEffect não roda.
  // Deixamos os dados num global para scripts/prerender.mjs gravar o <head>
  // certo no HTML estático de cada rota — sem isso, buscadores e prévias de
  // link (WhatsApp, Instagram) recebiam o título e a descrição da home.
  if (typeof window === "undefined") {
    (globalThis as Record<string, unknown>).__SEO_HEAD__ = {
      title, description, url: fullUrl, image: fullOgImage,
    };
  }

  useEffect(() => {
    // Update document title
    document.title = title;

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", description);
    }

    // Update canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonicalLink) {
      canonicalLink.href = fullUrl;
    }

    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", description);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", fullUrl);

    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute("content", fullOgImage);

    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute("content", title);

    const twitterDesc = document.querySelector('meta[name="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute("content", description);

    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterUrl) twitterUrl.setAttribute("content", fullUrl);

    const twitterImg = document.querySelector('meta[name="twitter:image"]');
    if (twitterImg) twitterImg.setAttribute("content", fullOgImage);
  }, [title, description, fullUrl, fullOgImage]);

  return null;
};

export default SEOHead;
