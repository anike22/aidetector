import {Helmet} from 'react-helmet-async';
import PageMeta from '@/components/common/PageMeta';
import MainLayout from '@/components/layouts/MainLayout';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import './yoruba.css';

const site='https://aidetector.cx';
const canonical=site+'/yoruba-ai-detector';
const title='Yoruba AI Detector: Free AI Checker for Yoruba Text';
const description='Check Yoruba text for signs of AI-generated writing. Use our free Yoruba AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/yoruba-ai-detector.webp';
const alt='Yoruba AI Detector by AIDetector.cx with high, mid and low tones on the vowel a';
const trail=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Yoruba AI Detector','/yoruba-ai-detector']];
const entity=(part:string)=>({'@id':canonical+'#'+part});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...entity('webpage'),'@type':'WebPage',url:canonical,name:title,description,inLanguage:['en','yo'],dateModified:'2026-12-19',
 publisher:{'@id':organizationEntity['@id']},breadcrumb:entity('breadcrumb'),primaryImageOfPage:entity('primaryimage'),mainEntity:{'@id':applicationEntity['@id']},hasPart:[entity('faq')]},
 {...entity('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...entity('breadcrumb'),'@type':'BreadcrumbList',itemListElement:trail.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:site+path}))},
 {...entity('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How It Works'],['language','Yoruba Language'],['tones','Tone Marks'],['letters','Alphabet'],['examples','Writing Examples'],['dialects','Dialects'],['accuracy','Accuracy'],['faq','FAQs'],['research','Research']];
export default function YorubaPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={canonical} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_NG"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root yo-page">
 <nav aria-label="Breadcrumb" className="al-crumb">{trail.map(([name,path],i)=>i===2?<span key={name} aria-current="page">{name}</span>:<span key={name}><a href={path}>{name}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Yoruba Language</div>
 <h1>Yoruba AI Detector</h1>
 <p>Check Yoruba essays, assignments and articles for signs of AI writing. Read highlighted sentences with tone marks and dialect in mind.</p>
 <p lang="yo">Ṣàyẹ̀wò àkọsílẹ̀ Yorùbá rẹ láti mọ̀ bóyá àwọn àmì kan wà tó fi hàn pé a lo AI láti kọ ọ́.</p>
 <a href="#ede-yoruba" lang="yo">Ka àlàyé yìí ní èdè Yorùbá</a><a href="#tones">Explore Yoruba tone marks ↓</a></div>
 <svg viewBox="0 0 242 190" aria-hidden="true">{['á','a','à'].map((v,i)=><g key={v} transform={'translate('+i*81+' 4)'}>
 <rect width="74" height="180" rx="24" fill={i===1?'#086656':'#353c99'}/>
 {[0,1,2].map(k=><path key={k} d={'M16 '+(28+k*25)+'h42'} stroke={i===k?'#98ffe7':'#ffffff55'} strokeWidth={i===k?7:2} strokeLinecap="round"/>)}
 <text x="37" y="149" textAnchor="middle" fontSize="50" fill="white">{v}</text></g>)}</svg></header>
 <section id="check" aria-label="Review Yoruba text"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity modes · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Yoruba resources">{links.map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
 <Guide/></div></MainLayout>
}
