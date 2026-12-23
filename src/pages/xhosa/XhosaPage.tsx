import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './xhosa.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/xhosa-ai-detector';
const url=site+path;
const title='Xhosa AI Detector: Free isiXhosa AI Checker';
const description='Check Xhosa text for signs of AI-generated writing. Use our free isiXhosa AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/xhosa-ai-detector.webp';
const alt='Xhosa AI Detector showing agreement in Umfundi uyafunda and Abafundi bayafunda';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Xhosa AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','xh'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Xhosa dictionary',inLanguage:['xh','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','Checker'],['how','How to check'],['agreement','Agreement'],['compare','Xhosa vs Zulu'],['clicks','Clicks'],['structure','Word parts'],['classes','Noun classes'],['dictionary','Dictionary'],['examples','Writing'],['regions','Map'],['xhosa','isiXhosa'],['faq','FAQs'],['research','Sources']];
export default function XhosaPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_ZA"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page xh-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for isiXhosa Text</div>
 <h1>Xhosa AI Detector</h1>
 <p>Review an isiXhosa essay, article or assignment with the general checker. No dedicated isiXhosa profile or accuracy estimate has been verified. A score cannot establish authorship.</p>
 <p lang="xh">Funda isicatshulwa sakho uze usithelekise namanqaku akho.</p>
 <a lang="xh" href="#xhosa">Funda isikhokelo ngesiXhosa</a> · <a href="#compare">Compare three languages</a></div>
 <svg viewBox="0 0 320 142" aria-hidden="true" fontWeight="700" fill="#17234d" lang="xh">
 {[['Umfundi','uyafunda'],['Abafundi','bayafunda']].map(([a,b],i)=><g key={a} transform={'translate(0 '+(i*73+2)+')'}><rect width="320" height="60" rx="16" fill={i?'#bceadd':'#ffdfa2'}/><text x="18" y="38" fontSize="22">{a}</text><path d="M127 31h28m-6 -6 6 6 -6 6" stroke="currentColor" fill="none" strokeWidth="2"/><text x="170" y="38" fontSize="22">{b}</text></g>)}</svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Xhosa guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
