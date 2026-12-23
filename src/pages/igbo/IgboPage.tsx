import {Helmet} from 'react-helmet-async';
import PageMeta from '@/components/common/PageMeta';
import MainLayout from '@/components/layouts/MainLayout';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Reading from './Reading';
import {faq} from './faq';
import '../africa/africa.css';
import './igbo.css';

const origin='https://aidetector.cx';
const url=origin+'/igbo-ai-detector';
const title='Igbo AI Detector: Free AI Checker for Igbo Text';
const description='Check Igbo text for signs of AI-generated writing. Use our free Igbo AI detector to review essays, articles and assignments with sentence-level insights.';
const image=origin+'/images/igbo-ai-detector.webp';
const alt='Igbo AI Detector from AIDetector.cx with the Igbo letters ị, ọ, ụ and ṅ';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Igbo AI Detector','/igbo-ai-detector']];
const ref=(id:string)=>({'@id':url+'#'+id});
const graph={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...ref('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','ig'],dateModified:'2026-12-19',
 publisher:{'@id':organizationEntity['@id']},breadcrumb:ref('breadcrumb'),primaryImageOfPage:ref('primaryimage'),mainEntity:{'@id':applicationEntity['@id']},hasPart:[ref('faq')]},
 {...ref('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...ref('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))},
 {...ref('faq'),'@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
]};
export default function IgboPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[graph]}/>
 <Helmet><meta property="og:locale" content="en_NG"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root ig-page">
 <nav aria-label="Breadcrumb" className="al-crumb">{crumbs.map(([name,path],i)=>i<2?<span key={path}><a href={path}>{name}</a> / </span>:<span key={path} aria-current="page">{name}</span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Igbo Language</div>
 <h1>Igbo AI Detector</h1>
 <p>Check Igbo essays, articles and assignments for signs of AI writing. Review highlighted sentences in context.</p>
 <p lang="ig">Nyochaa ederede Igbo gị ka ị mata ma è nwere ihe na-egosi na e ji AI dee ya.</p>
 <a href="#asusu-igbo" lang="ig">Gụọ nkọwa a n’asụsụ Igbo ↓</a><a href="#examples">Explore Igbo Writing Examples ↓</a></div>
 <svg viewBox="0 0 264 174" aria-hidden="true">{['ị','ọ','ụ','ṅ'].map((ch,i)=><g key={ch} transform={'translate('+(i%2*120+12)+' '+(Math.floor(i/2)*82+6)+')'}>
 <rect width="110" height="72" rx="18" fill={i===0||i===3?'#353c99':'#086656'}/><text x="55" y="50" textAnchor="middle" fontSize="44" fontWeight="600" fill="white">{ch}</text></g>)}</svg></header>
 <section id="check" aria-label="Check Igbo writing"><MultilingualDetectorLink/></section>
 <nav className="al-links" aria-label="Igbo guide">{[['check','AI Detector'],['how','How It Works'],['language','Igbo Language'],['examples','Writing Examples'],['dialects','Dialects'],['accuracy','Accuracy'],['faq','FAQs'],['research','Research']].map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
 <Reading/></div></MainLayout>
}
