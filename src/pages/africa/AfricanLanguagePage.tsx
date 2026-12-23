import { Helmet } from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Explorer,{Atlas} from './Explorer';
import Guide from './Guide';
import {languages} from './languages';
import {faq} from './faq';
import './africa.css';

const name='African Language AI Detector';
const title=name+' – Free AI Text Checker';
const description='Check text for signs of AI-generated writing. Explore AI detection for African languages, including Igbo, Yoruba and Hausa, and understand its limits.';
const url='https://aidetector.cx/african-language-ai-detector';
const image=url.replace('/african-', '/images/african-')+'.webp';
const alt='African Language AI Detector by AIDetector.cx with five regions of Africa';
const ref=(id:string)=>({'@id':url+'#'+id});
const graph={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...ref('webpage'),'@type':'WebPage',name,url,description,inLanguage:'en',dateModified:'2026-12-19',
  author:{'@id':organizationEntity['@id']},breadcrumb:ref('breadcrumb'),primaryImageOfPage:ref('image'),
  mainEntity:{'@id':applicationEntity['@id']},hasPart:[ref('faq')],mentions:ref('languages')},
 {...ref('image'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...ref('breadcrumb'),'@type':'BreadcrumbList',itemListElement:[
   {'@type':'ListItem',name:'Home',position:1,item:'https://aidetector.cx/'},
   {'@type':'ListItem',name,position:2,item:url}]},
 {...ref('languages'),'@type':'ItemList',name:'African language directory',itemListElement:languages.map((l,i)=>({
  '@type':'ListItem',position:i+1,item:{'@type':'Language',name:l.name,alternateName:l.native}}))},
 {...ref('faq'),'@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
]};
export default function AfricanLanguagePage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[graph]}/>
 <Helmet><meta property="og:locale" content="en_US"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root">
 <nav aria-label="Breadcrumb" className="al-crumb"><a href="/">Home</a> / <span aria-current="page">{name}</span></nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for African Languages</div>
 <h1>{name}</h1><p>Check an essay, article or translation in its original language. Explore how spelling, script and switches between languages can shape a result.</p>
 <a href="/#detector-input">Check Your Text for AI →</a> <a href="#languages">Explore African Languages ↓</a></div><Atlas/></header>
 <nav aria-label="On this page" className="al-links">{[['check','AI Detector'],['languages','Languages'],['how','How It Works'],['challenges','Language Challenges'],['research','Research'],['faq','FAQs']].map(([id,label])=><a href={'#'+id} key={id}>{label}</a>)}</nav>
 <section aria-label="Check your writing" id="check"><MultilingualDetectorLink/></section>
 <p className="al-trust">Balanced and High-Sensitivity modes · Sentence-level insights · Guest checks within your allowance</p>
 <Explorer/><Guide/>
 </div></MainLayout>
}
