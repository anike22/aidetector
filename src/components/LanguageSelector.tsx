import { useSyncExternalStore } from 'react';
import { Globe } from 'lucide-react';

const locales = ['en-US','fr','es','pt'] as const;
type Locale = typeof locales[number];
type Choice = 'auto' | Locale;
const names = ['English (US)', 'Français', 'Español', 'Português'];
const labels = ['ENG, US','FR','ES','PT'];
const key = 'aidetector.ui-language.v1';
const catalog: Record<string,string[]> = {

 "Advanced Multilingual AI Detection": [
  "Détection IA multilingue",
  "Detección de IA multilingüe",
  "Detecção de IA multilíngue"
 ],
 "Dual Detection": [
  "Double détection",
  "Detección dual",
  "Detecção dupla"
 ],
 "Sentence Analysis": [
  "Analyse par phrase",
  "Análisis por frase",
  "Análise por frase"
 ],
 "Explainable Results": [
  "Résultats expliqués",
  "Resultados explicados",
  "Resultados explicados"
 ],
 "Embed Widget": [
  "Intégrer le widget",
  "Insertar widget",
  "Incorporar widget"
 ],
 "Sitemap": [
  "Plan du site",
  "Mapa del sitio",
  "Mapa do site"
 ],
 "Detect AI-generated, human-written and mixed content across multiple languages with independent detection modes, sentence-level analysis and explainable results.": [
  "Repérez les contenus humains, générés par IA ou mixtes en plusieurs langues grâce à des modes indépendants et à une analyse expliquée phrase par phrase.",
  "Identifica textos humanos, de IA o mixtos en varios idiomas con modos independientes y resultados explicados frase por frase.",
  "Identifique textos humanos, de IA ou mistos em vários idiomas com modos independentes e resultados explicados frase por frase."
 ],
 "Language": [
  "Langue",
  "Idioma",
  "Idioma"
 ],
 "Automatic": [
  "Automatique",
  "Automático",
  "Automático"
 ],
 "Sign In": [
  "Connexion",
  "Entrar",
  "Entrar"
 ],
 "Start Free": [
  "Essai gratuit",
  "Empezar gratis",
  "Começar grátis"
 ],
 "Sign Out": [
  "Déconnexion",
  "Salir",
  "Sair"
 ],
 "Tools": [
  "Outils",
  "Herramientas",
  "Ferramentas"
 ],
 "View all tools": [
  "Tous les outils",
  "Ver herramientas",
  "Ver ferramentas"
 ],
 "Resources": [
  "Ressources",
  "Recursos",
  "Recursos"
 ],
 "Solutions": [
  "Solutions",
  "Soluciones",
  "Soluções"
 ],
 "Integrations & API": [
  "Intégrations et API",
  "Integraciones y API",
  "Integrações e API"
 ],
 "Integrations": [
  "Intégrations",
  "Integraciones",
  "Integrações"
 ],
 "Pricing": [
  "Tarifs",
  "Precios",
  "Preços"
 ],
 "Pricing Plans": [
  "Offres et tarifs",
  "Planes y precios",
  "Planos e preços"
 ],
 "AI Paper Checker": ["Vérificateur de documents IA", "Revisor de documentos con IA", "Verificador de documentos com IA"],
 "AI Detector": [
  "Détecteur IA",
  "Detector de IA",
  "Detector de IA"
 ],
 "AI Humanizer": [
  "Humaniseur IA",
  "Humanizador de IA",
  "Humanizador de IA"
 ],
 "AI Checker for Bloggers": [
  "Détecteur IA pour blogs",
  "Detector de IA para blogs",
  "Detector de IA para blogs"
 ],
 "Grammar Checker": [
  "Correcteur grammatical",
  "Corrector gramatical",
  "Corretor gramatical"
 ],
 "Plagiarism Checker": [
  "Vérificateur de plagiat",
  "Detector de plagio",
  "Verificador de plágio"
 ],
 "AI Summarizer": [
  "Résumé par IA",
  "Resumen con IA",
  "Resumo com IA"
 ],
 "Word Counter": [
  "Compteur de mots",
  "Contador de palabras",
  "Contador de palavras"
 ],
 "SEO Assistant": [
  "Assistant SEO",
  "Asistente SEO",
  "Assistente SEO"
 ],
 "Essay Studio": [
  "Atelier de rédaction",
  "Taller de redacción",
  "Oficina de redação"
 ],
 "WordPress Plugin": [
  "Extension WordPress",
  "Plugin de WordPress",
  "Plugin do WordPress"
 ],
 "Chrome Extension": [
  "Extension Chrome",
  "Extensión de Chrome",
  "Extensão do Chrome"
 ],
 "Research & Resources": [
  "Recherche et ressources",
  "Investigación y recursos",
  "Pesquisa e recursos"
 ],
 "Educational Guides": [
  "Guides pédagogiques",
  "Guías educativas",
  "Guias educativos"
 ],
 "Research & Benchmarks": [
  "Recherche et évaluations",
  "Investigación y pruebas",
  "Pesquisa e testes"
 ],
 "Company & Trust": [
  "Entreprise et confiance",
  "Empresa y confianza",
  "Empresa e confiança"
 ],
 "AI Detection for Organizations": [
  "Détection IA pour les organisations",
  "Detección de IA para organizaciones",
  "Detecção de IA para organizações"
 ],
 "About Us": [
  "À propos",
  "Quiénes somos",
  "Sobre nós"
 ],
 "Contact Support": [
  "Contacter le support",
  "Contactar con soporte",
  "Falar com o suporte"
 ],
 "Privacy Policy": [
  "Politique de confidentialité",
  "Política de privacidad",
  "Política de privacidade"
 ],
 "Terms of Service": [
  "Conditions d’utilisation",
  "Términos de servicio",
  "Termos de serviço"
 ],
 "Cookie Settings": [
  "Paramètres des cookies",
  "Ajustes de cookies",
  "Configurações de cookies"
 ],
 "Guides": [
  "Guides",
  "Guías",
  "Guias"
 ],
 "Research": [
  "Recherche",
  "Investigación",
  "Pesquisa"
 ],
 "Comparisons": [
  "Comparaisons",
  "Comparaciones",
  "Comparações"
 ],
 "Case Studies": [
  "Études de cas",
  "Casos de estudio",
  "Estudos de caso"
 ],
 "Blog & News": [
  "Blog et actualités",
  "Blog y noticias",
  "Blog e notícias"
 ],
 "AI Detector for": [
  "Détecteur IA pour",
  "Detector de IA para",
  "Detector de IA para"
 ],
 "ChatGPT, AI & Human-Written Content": [
  "ChatGPT, les textes générés par IA et les textes humains",
  "ChatGPT, textos de IA y textos humanos",
  "ChatGPT, textos de IA e textos humanos"
 ],
 "Free AI Detector — Check your text below for ChatGPT, Claude, and Gemini patterns with instant, sentence-by-sentence accuracy.": [
  "Détecteur IA gratuit — Repérez les traces de ChatGPT, Claude et Gemini dans votre texte, phrase par phrase.",
  "Detector de IA gratis — Busca patrones de ChatGPT, Claude y Gemini en tu texto, frase por frase.",
  "Detector de IA grátis — Verifique padrões do ChatGPT, Claude e Gemini no seu texto, frase por frase."
 ],
 "Watch how it works (60s)": [
  "Voir la démo (60 s)",
  "Ver cómo funciona (60 s)",
  "Veja como funciona (60 s)"
 ],
 "“Before you trust it, check it.”": [
  "« Vérifiez avant de faire confiance. »",
  "«Comprueba antes de confiar».",
  "“Verifique antes de confiar.”"
 ],
 "AI Text Detector": [
  "Détecteur de texte IA",
  "Detector de texto IA",
  "Detector de texto IA"
 ],
 "AI Image Detector": [
  "Détecteur d’images IA",
  "Detector de imágenes IA",
  "Detector de imagens IA"
 ],
 "AI Video Detector": [
  "Détecteur de vidéos IA",
  "Detector de vídeos IA",
  "Detector de vídeos IA"
 ],
 "Deepfake Image": [
  "Image truquée",
  "Imagen deepfake",
  "Imagem deepfake"
 ],
 "Deepfake Video": [
  "Vidéo truquée",
  "Vídeo deepfake",
  "Vídeo deepfake"
 ],
 "AI Voice Detector": [
  "Détecteur de voix IA",
  "Detector de voz IA",
  "Detector de voz IA"
 ],
 "Plagiarism Detector": [
  "Détecteur de plagiat",
  "Detector de plagio",
  "Detector de plágio"
 ],
 "Hallucination Detector": [
  "Détecteur d’hallucinations",
  "Detector de alucinaciones",
  "Detector de alucinações"
 ],
 "Citation Verifier": [
  "Vérification des sources",
  "Verificador de citas",
  "Verificador de citações"
 ],
 "Writing Monitor": [
  "Suivi de rédaction",
  "Seguimiento de escritura",
  "Monitor de escrita"
 ],
 "Report History": [
  "Historique des rapports",
  "Historial de informes",
  "Histórico de relatórios"
 ],
 "Free": [
  "Gratuit",
  "Gratis",
  "Grátis"
 ],
 "Document Content": [
  "Document",
  "Documento",
  "Documento"
 ],
 "Upload": [
  "Importer",
  "Subir",
  "Enviar"
 ],
 "Try Sample": [
  "Exemple",
  "Ejemplo",
  "Exemplo"
 ],
 "27 language profiles": [
  "27 profils linguistiques",
  "27 perfiles lingüísticos",
  "27 perfis linguísticos"
 ],
 "Sentence-level detection": [
  "Analyse par phrase",
  "Análisis por frase",
  "Análise por frase"
 ],
 "Paste your text here (minimum 20 words) to detect AI-generated content across languages...": [
  "Collez votre texte ici (20 mots minimum) pour détecter les passages générés par IA…",
  "Pega tu texto aquí (mínimo 20 palabras) para detectar contenido generado por IA…",
  "Cole seu texto aqui (mínimo de 20 palavras) para detectar conteúdo gerado por IA…"
 ],
 "words": [
  "mots",
  "palabras",
  "palavras"
 ],
 "Humanize": [
  "Humaniser",
  "Humanizar",
  "Humanizar"
 ],
 "Detect AI": [
  "Détecter l’IA",
  "Detectar IA",
  "Detectar IA"
 ],
 "Analyzing...": [
  "Analyse…",
  "Analizando…",
  "Analisando…"
 ],
 "Humanize this text": [
  "Humaniser ce texte",
  "Humanizar este texto",
  "Humanizar este texto"
 ],
 "Detect AI Content Free": [
  "Détecter l’IA gratuitement",
  "Detectar IA gratis",
  "Detectar IA grátis"
 ],
 "Detect AI Images Free": [
  "Vérifier une image gratuitement",
  "Detectar imágenes de IA gratis",
  "Verificar imagens de IA grátis"
 ],
 "Detect AI Videos Free": [
  "Vérifier une vidéo gratuitement",
  "Detectar vídeos de IA gratis",
  "Verificar vídeos de IA grátis"
 ],
 "Back to": [
  "Retour à",
  "Volver a",
  "Voltar para"
 ]
};
function read(): Choice {
  try {
    const saved = window.localStorage.getItem(key);
    return locales.find(l=>l===saved) ?? 'auto';
  } catch { return 'auto'; }
}
let choice=read();
function current(): Locale {
  return choice==='auto' ? browserLocale() : choice;
}
function browserLocale(): Locale {
  if (typeof navigator!=='undefined') {
    for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const match=locales.find(l=>l.split('-')[0]===tag?.toLowerCase().split('-')[0]);
      if (match) return match;
    }
  }
  return 'en-US';
}
const listeners = new Set<()=>void>();
function notify(){ listeners.forEach(fn=>fn()); }
function storeChanged(e:StorageEvent){
  if(e.key===key || e.key===null){ choice=read(); notify(); }
}
function subscribe(fn:()=>void){
  if (!listeners.size) {
    window.addEventListener('languagechange',notify);
    window.addEventListener('storage',storeChanged);
  }
  listeners.add(fn);
  return ()=>{
    listeners.delete(fn);
    if(!listeners.size){
      window.removeEventListener('languagechange',notify);
      window.removeEventListener('storage',storeChanged);
    }
  };
}
export function useUI(){
  const locale=useSyncExternalStore(subscribe,current,()=> 'en-US' as const);
  const index=locales.indexOf(locale);
  return {locale, t:(english:string)=>index===0 ? english : catalog[english]?.[index-1] ?? english};
}
export function LanguageSelector({compact=false}:{compact?:boolean}){
  const {locale,t}=useUI();
  const selected=useSyncExternalStore(subscribe,()=>choice,()=> 'auto' as const);
  const index=locales.indexOf(locale);
  return <label lang={locale} className="relative inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-within:ring-2 focus-within:ring-primary">
    <Globe aria-hidden="true" className="h-3.5 w-3.5 text-primary"/>
    <span aria-hidden="true">{compact ? labels[index] : names[index]} ▾</span>
    <select className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={t('Language')+' · '+names[index]} value={selected}
      onChange={e=>{
        choice=locales.find(l=>l===e.target.value) ?? 'auto';
        try {window.localStorage.setItem(key,choice);} catch { /* Keep the choice in memory. */ }
        notify();
      }}>
      <option value="auto">{t('Automatic')} · {names[locales.indexOf(browserLocale())]}</option>
      {locales.map((l,i)=><option key={l} lang={l} value={l}>{names[i]}</option>)}
    </select>
  </label>;
}
