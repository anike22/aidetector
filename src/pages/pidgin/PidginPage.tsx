import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import './pidgin.css';

const site='https://aidetector.cx';
const path='/pidgin-ai-detector';
const url=site+path;
const title='Pidgin AI Detector: Free Nigerian Pidgin AI Checker';
const description='Check Nigerian Pidgin and Pidgin English for signs of AI-generated writing. Use our free Pidgin AI detector to review articles, messages and essays.';
const image=site+'/images/pidgin-ai-detector.webp';
const alt='Nigerian Pidgin AI Detector by AIDetector.cx with How far? and No wahala in conversation bubbles';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Nigerian Pidgin AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','pcm'],dateModified:'2026-12-20',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How It Works'],['language','Nigerian Pidgin'],['compare','Pidgin vs English'],['examples','Writing Examples'],['dictionary','Vocabulary'],['grammar','Grammar'],['regions','Regional Variations'],['accuracy','Accuracy'],['faq','FAQs'],['research','Research']];
export default function PidginPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_NG"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Nigerian Pidgin English</div>
 <h1>Nigerian Pidgin AI Detector</h1>
 <p>Review essays, articles and messages with our general AI checker. There’s no dedicated Nigerian Pidgin model or verified Pidgin score here.</p>
 <p lang="pcm">You fit check your write-up here. Result alone no fit tell you who write am.</p>
 <a href="#naija-pidgin">Read This Explanation for Naija Pidgin</a><a href="#dictionary">Explore the Pidgin Dictionary</a></div>
 <svg viewBox="0 0 260 156" aria-hidden="true"><path fill="#30388b" d="M2 24Q2 4 22 4H162Q182 4 182 24V44Q182 64 162 64H56L20 82V64Q2 64 2 44Z"/>
 <path fill="#086655" d="M61 102Q61 82 81 82H237Q257 82 257 102V123Q257 142 238 142V156L206 142H81Q61 142 61 122Z"/>
 <g textAnchor="middle" fontSize="24" fontWeight="700" fill="white"><text x="92" y="43">How far?</text><text x="159" y="121">No wahala</text></g></svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Pidgin guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
