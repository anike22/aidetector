import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './kinyarwanda.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/kinyarwanda-ai-detector';
const url=site+path;
const title='Kinyarwanda AI Detector: Free AI Checker for Rwanda';
const description='Check Kinyarwanda text for signs of AI-generated writing. Use our free AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/kinyarwanda-ai-detector.webp';
const alt='Kinyarwanda AI Detector showing agreement in Igitabo ni cyiza and Ibitabo ni byiza';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Kinyarwanda AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','rw'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Kinyarwanda dictionary',inLanguage:['rw','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','Checker'],['how','How to check'],['classes','Noun classes'],['agreement','Agreement'],['structure','Words'],['tone','Tone and length'],['kirundi','Kirundi'],['compare','English and French'],['dictionary','Dictionary'],['examples','Writing'],['proverbs','Proverbs'],['regions','Map'],['kinyarwanda','Ikinyarwanda'],['faq','FAQs'],['research','Sources']];
export default function KinyarwandaPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_RW"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page rw-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Kinyarwanda Text</div>
 <h1>Kinyarwanda AI Detector</h1>
 <p>Review an essay, article or assignment with the general checker. No dedicated Kinyarwanda or Kirundi scoring profile has been verified. A result cannot prove who wrote a passage.</p>
 <h2 lang="rw">Kugenzura Inyandiko z'Ikinyarwanda</h2>
 <a href="#kinyarwanda" lang="rw">Soma ibisobanuro</a> · <a href="#agreement">Try the agreement exercise</a></div>
 <svg viewBox="0 0 330 154" aria-hidden="true" fill="#132849" fontWeight="700" lang="rw">
 {['Igitabo','Ibitabo'].map((word,i)=><g key={word} transform={'translate(0 '+(i*78+2)+')'}><rect width="328" height="68" rx="18" fill={i?'#aee6da':'#ffdfa2'}/><text x="18" y="43" fontSize="24">{word}</text><text x="148" y="43" fontSize="22">ni</text><text x="209" y="43" fontSize="24">{i?'byiza':'cyiza'}</text><path d="M25 51H56M211 51H242" stroke="#13554f" strokeWidth="3"/></g>)}</svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Kinyarwanda guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
