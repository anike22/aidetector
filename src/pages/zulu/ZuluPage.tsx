import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './zulu.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/zulu-ai-detector';
const url=site+path;
const title='Zulu AI Detector: Free isiZulu AI Checker';
const description='Check Zulu text for signs of AI-generated writing. Use our free isiZulu AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/zulu-ai-detector.webp';
const alt='Zulu AI Detector with three written click families illustrated by cela, qala and xoxa';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Zulu AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','zu'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'isiZulu dictionary',inLanguage:['zu','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How to check'],['examples','Examples'],['clicks','Click consonants'],['grammar','Word structure'],['classes','Noun classes'],['compare','Zulu vs English'],['dictionary','Dictionary'],['regions','Regional varieties'],['accuracy','Limitations'],['isizulu','isiZulu'],['faq','FAQs'],['research','Research']];
export default function ZuluPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_ZA"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page zu-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for isiZulu Text</div>
 <h1>Zulu AI Detector</h1>
 <p>Review isiZulu essays, articles and assignments for signs of AI writing. This general checker has no dedicated isiZulu detection profile.</p>
 <p lang="zu">Namathisela umbhalo wakho lapha. Bheka umphumela kanye nemibhalo yakho yokuqala.</p>
 <a lang="zu" href="#isizulu">Funda le ncazelo ngesiZulu</a> <a href="#clicks">Explore Zulu Click Consonants</a></div>
 <svg viewBox="0 0 300 155" aria-hidden="true" textAnchor="middle" fontWeight="700" fill="#17234d">
 {['cela','qala','xoxa'].map((word,i)=><g key={word} transform={'translate('+(i*96+7)+' 7)'}>
 <rect width="90" height="137" rx="22" fill={['#99ead6','#ffdf97','#c4ccff'][i]}/><text x="45" y="75" fontSize="66">{word[0]}</text><text x="45" y="114" fontSize="19">{word}</text></g>)}</svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Zulu guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
