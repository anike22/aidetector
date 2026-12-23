import { Helmet } from 'react-helmet-async';
import PageMeta from '@/components/common/PageMeta';
import MainLayout from '@/components/layouts/MainLayout';
import { applicationEntity, organizationEntity } from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import { faq } from './faq';
import '../africa/africa.css';
import './hausa.css';

const origin='https://aidetector.cx';
const path='/hausa-ai-detector';
const url=origin+path;
const title='Hausa AI Detector: Free AI Checker for Hausa Text';
const description='Check Hausa text for signs of AI-generated writing. Use our free Hausa AI detector to review essays, articles and assignments with sentence-level insights.';
const image=origin+'/images/hausa-ai-detector.webp';
const alt='Hausa AI Detector by AIDetector.cx with hooked Hausa letters and opposing reading directions';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Hausa AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const graph={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','ha'],dateModified:'2026-12-20',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,route],index)=>({'@type':'ListItem',position:index+1,name,item:origin+route}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How It Works'],['language','Hausa Language'],['scripts','Boko and Ajami'],['letters','Hausa Characters'],['examples','Writing Examples'],['dialects','Dialects'],['accuracy','Accuracy'],['faq','FAQs'],['research','Research']];
export default function HausaPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[graph]}/>
 <Helmet><meta property="og:locale" content="en_NG"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root ha-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([name,to])=>to===path?<span key={name} aria-current="page">{name}</span>:<span key={name}><a href={to}>{name}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Hausa Language</div>
 <h1>Hausa AI Detector</h1>
 <p>Check Hausa essays, articles and assignments for signs of AI writing. Review each highlighted sentence in context.</p>
 <p lang="ha">Bincika rubutunka na Hausa domin gano alamun amfani da fasahar AI.</p>
 <a href="#harshen-hausa" lang="ha">Karanta wannan bayani cikin Hausa</a><a href="#scripts">Explore Hausa Boko and Ajami</a></div>
 <svg aria-hidden="true" viewBox="0 0 264 146">
 <path d="M0 68L58 10H206L264 68L206 136H58Z" fill="#272f74"/>
 <path d="M73 32H187L177 23M191 114H77L87 123" stroke="#86eed1" strokeWidth="5" fill="none" strokeLinecap="round"/>
 <text x="132" y="91" fontSize="50" fontWeight="700" fill="white" textAnchor="middle">Ɓ Ɗ Ƙ</text></svg></header>
 <section id="check" aria-label="Review Hausa writing"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Hausa guide">{links.map(([key,name])=><a key={key} href={'#'+key}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
