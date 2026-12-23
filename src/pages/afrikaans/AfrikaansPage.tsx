import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './afrikaans.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/afrikaans-ai-detector';
const url=site+path;
const title='Afrikaans AI Detector: Free Afrikaans AI Checker';
const description='Check Afrikaans text for signs of AI-generated writing. Use our free Afrikaans AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/afrikaans-ai-detector.webp';
const alt='Afrikaans AI Detector with the two parts of skoolboek, skool and boek';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Afrikaans AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','af'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Afrikaans dictionary',inLanguage:['af','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How to check'],['examples','Examples'],['compounds','Compounds'],['negation','Double negatives'],['grammar','Grammar'],['marks','Diacritics'],['compare','Afrikaans vs Dutch'],['dictionary','Dictionary'],['regions','Regional varieties'],['accuracy','Limitations'],['afrikaans','Afrikaans'],['faq','FAQs'],['research','Research']];
export default function AfrikaansPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_ZA"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page af-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Afrikaans Text</div>
 <h1>Afrikaans AI Detector</h1>
 <p>Check Afrikaans essays and articles for signs of AI writing. The checker recognizes Afrikaans and uses general scoring.</p>
 <h2 lang="af">Gratis Afrikaanse KI-toetser</h2>
 <p lang="af">Plak jou teks hieronder en vergelyk die uitslag met jou konsepte.</p>
 <a lang="af" href="#afrikaans">Lees die gids in Afrikaans</a> · <a href="#compounds">Explore compounds</a></div>
 <svg viewBox="0 0 300 150" aria-hidden="true" textAnchor="middle" fontWeight="700" fill="#17234d">
 <path d="M70 55V75H230V55M150 75V100" stroke="#22676a" strokeWidth="3" fill="none"/>
 {['skool','boek','skoolboek'].map((word,i)=><g key={word} transform={'translate('+[5,165,85][i]+' '+(i===2?92:5)+')'}>
 <rect width="130" height="53" rx="16" fill={['#99ead6','#ffdf97','#c4ccff'][i]}/><text x="65" y="34" fontSize="21">{word}</text></g>)}</svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Afrikaans guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
