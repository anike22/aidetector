import {Helmet} from 'react-helmet-async';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {applicationEntity,organizationEntity} from '@/lib/trustEvidence';
import MultilingualDetectorLink from '../africa/MultilingualDetectorLink';
import Guide from './Guide';
import {faq} from './faq';
import '../africa/africa.css';
import '../pidgin/pidgin.css';
import './amharic.css';
import {words} from './words';

const site='https://aidetector.cx';
const path='/amharic-ai-detector';
const url=site+path;
const title='Amharic AI Detector: Free AI Checker for Amharic Text';
const description='Check Amharic text for signs of AI-generated writing. Use our free Amharic AI detector to review essays, articles and assignments with sentence-level insights.';
const image=site+'/images/amharic-ai-detector.webp';
const alt='Amharic AI Detector with a row of Ethiopic characters spelling ሰላም';
const crumbs=[['Home','/'],['African Language AI Detector','/african-language-ai-detector'],['Amharic AI Detector',path]];
const id=(key:string)=>({'@id':url+'#'+key});
const schema={'@context':'https://schema.org','@graph':[
 organizationEntity,{...applicationEntity,'@type':'WebApplication'},
 {...id('webpage'),'@type':'WebPage',url,name:title,description,inLanguage:['en','am'],dateModified:'2026-12-21',
 publisher:{'@id':organizationEntity['@id']},mainEntity:{'@id':applicationEntity['@id']},breadcrumb:id('breadcrumb'),primaryImageOfPage:id('primaryimage'),hasPart:[id('faq'),id('dictionary')]},
 {...id('primaryimage'),'@type':'ImageObject',url:image,width:1200,height:630,caption:alt},
 {...id('breadcrumb'),'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:site+to}))},
 {...id('dictionary'),'@type':'DefinedTermSet',name:'Amharic dictionary',inLanguage:['am','en'],
 hasDefinedTerm:words.map(([name,description])=>({'@type':'DefinedTerm',name,description,inDefinedTermSet:id('dictionary')}))},
 {...id('faq'),'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
]};
const links=[['check','AI Detector'],['how','How to check'],['examples','Examples'],['grammar','Word structure'],['fidel','Fidel'],['punctuation','Punctuation'],['compare','Amharic vs English'],['dictionary','Dictionary'],['regions','Ethiopia map'],['accuracy','Limitations'],['amharic','አማርኛ'],['faq','FAQs'],['research','Research']];
export default function AmharicPage(){
 return <MainLayout>
 <PageMeta title={title} description={description} canonicalUrl={url} ogImage={image} schemas={[schema]}/>
 <Helmet><meta property="og:locale" content="en_ET"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content={alt}/><meta name="twitter:image:alt" content={alt}/></Helmet>
 <div className="al-root pcm-page am-page">
 <nav className="al-crumb" aria-label="Breadcrumb">{crumbs.map(([label,to])=>to===path?<span key={to} aria-current="page">{label}</span>:<span key={to}><a href={to}>{label}</a> / </span>)}</nav>
 <header className="al-hero"><div><div className="al-label">Free AI Checker for Amharic (<span lang="am">አማርኛ</span>) Text</div>
 <h1>Amharic AI Detector</h1>
 <p>Review an Amharic essay, assignment or article for signs of AI writing. The checker can identify Amharic and uses general scoring.</p>
 <p lang="am" dir="ltr">ጽሑፍዎን እዚህ ያስገቡ። ውጤቱን ከዋናው ጽሑፍ ጋር ያነጻጽሩ።</p>
 <a lang="am" href="#amharic">ይህን መረጃ በአማርኛ ያንብቡ</a> <a href="#fidel">Explore the Fidel chart</a></div>
 <svg viewBox="0 0 300 155" aria-hidden="true" textAnchor="middle" fontWeight="700" fill="#17234d">
 {['ሰ','ላ','ም'].map((part,i)=><g key={part} transform={'translate('+(i*96+8)+' 12)'}><rect width="89" height="88" rx="16" fill={['#97efdb','#ffe7aa','#c6cdff'][i]}/><text lang="am" x="44" y="60" fontSize="45">{part}</text></g>)}
 <text x="150" y="135" fontSize="21">Selam · Hello</text></svg></header>
 <section id="check" aria-label="General AI text checker"><MultilingualDetectorLink/></section>
 <div className="al-trust">Balanced and High-Sensitivity · Sentence highlights · <a href="/privacy">Privacy policy</a></div>
 <nav className="al-links" aria-label="Amharic guide">{links.map(([anchor,name])=><a key={anchor} href={'#'+anchor}>{name}</a>)}</nav>
 <Guide/></div></MainLayout>
}
