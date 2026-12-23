import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './swahili.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/swahili-ai-detector';
const url=site+path;
const title='Swahili AI Detector: Free Kiswahili AI Checker';
const description='Check Swahili text for signs of AI-generated writing. Use our free Kiswahili AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/swahili-ai-detector.webp';
const alt='Swahili AI Detector with the five parts of Ninakupenda, meaning I love you';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Swahili AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','sw'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Kiswahili dictionary',inLanguage:['sw','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How to check'],['examples','Examples'],['grammar','Verb structure'],['classes','Noun classes'],['compare','Swahili vs English'],['dictionary','Dictionary'],['regions','Regional varieties'],['accuracy','Limitations'],['kiswahili','Kiswahili'],['faq','FAQs'],['research','Research']];
export default function SwahiliPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_KE"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page sw-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Kiswahili Text</div>
 <h1>Swahili AI Detector</h1>
 <p>Review a Kiswahili essay, assignment or article for signs of AI writing. The checker can identify Swahili and uses general scoring.</p>
 <p lang="sw">Bandika maandishi yako hapa. Matokeo pekee hayawezi kuthibitisha nani aliyaandika.</p>
 <a lang="sw" href="#kiswahili">Soma maelezo haya kwa Kiswahili</a></div>
 <svg viewBox="0 0 300 155" aria-hidden="true" textAnchor="middle" fontWeight="700" fill="#17234d">
 <text x="150" y="32" fontSize="25">Ninakupenda</text>
 {['Ni','na','ku','pend','a'].map((part,i)=><g key={part} transform={'translate('+(i*60)+' 54)'}><rect width="57" height="49" rx="11" fill={['#97efdb','#c6cdff','#ffe7aa','#a2dfff','#ffbaba'][i]}/><text x="28" y="31" fontSize="19">{part}</text></g>)}
 <text x="150" y="136" fontSize="20">I love you</text></svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Swahili guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
