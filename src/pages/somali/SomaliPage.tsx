import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './somali.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/somali-ai-detector';
const url=site+path;
const title='Somali AI Detector: Free AI Checker for Somali Text';
const description='Check Somali text for signs of AI-generated writing. Use our free Somali AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/somali-ai-detector.webp';
const alt='Somali AI Detector comparing bur for flour with buur for a hill';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Somali AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','so'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Somali dictionary',inLanguage:['so','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','Checker'],['how','How to check'],['vowels','Vowel length'],['alphabet','Alphabet'],['structure','Word forms'],['sentences','Sentences'],['compare','Three languages'],['dictionary','Dictionary'],['examples','Writing'],['poetry','Poetry'],['regions','Map'],['somali','Af-Soomaali'],['faq','FAQs'],['research','Sources']];
export default function SomaliPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_SO"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page so-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Af-Soomaali Text</div>
 <h1>Somali AI Detector</h1>
 <p>Review Somali essays, articles and assignments with the general checker. It can identify Somali. No separate accuracy estimate for Somali or Maay has been verified.</p>
 <h2 lang="so">Hubinta Qoraalka Af-Soomaaliga</h2>
 <a lang="so" href="#somali">Akhri hagaha</a> · <a href="#vowels">Explore vowel length</a></div>
 <svg viewBox="0 0 310 145" aria-hidden="true" textAnchor="middle" fill="#152a48">
 {['bur','buur'].map((word,i)=><g key={word} transform={'translate('+(i*155)+' 3)'}><rect width="146" height="134" rx="19" fill={i?'#b1e9df':'#ffe1a5'}/>
 <path d={i?'M28 56L64 16L83 36L96 25L122 56Z':'M37 39Q75 1 109 39L96 57H50Z'} fill="#fff"/><path d={i?'M28 56L64 16L83 36L96 25L122 56':'M37 39H109L96 57H50Z'} stroke="#26436a" fill="none" strokeWidth="3"/>
 <text x="73" y="91" fontWeight="700" fontSize="30" lang="so">{word}</text><text x="73" y="117" fontSize="17">{i?'hill':'flour'}</text></g>)}</svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Somali guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
