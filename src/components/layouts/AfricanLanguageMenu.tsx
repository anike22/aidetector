import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown, Globe } from 'lucide-react';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { useUI } from '@/components/LanguageSelector';

const hub = '/african-language-ai-detector';
const regions = [
  ['West Africa', [['Yoruba','yoruba'], ['Igbo','igbo'], ['Hausa','hausa']]],
  ['East Africa', [['Swahili','swahili'], ['Amharic','amharic'], ['Somali','somali']]],
  ['Southern Africa', [['Afrikaans','afrikaans']]],
] as const;

const words: Record<string,string[]> = {
  fr:['Détecteur IA pour langues africaines','Afrique de l’Ouest','Afrique de l’Est','Afrique australe','Paramètres généraux'],
  es:['Detector de IA para lenguas africanas','África occidental','África oriental','África austral','Ajustes generales'],
  pt:['Detector de IA para línguas africanas','África Ocidental','África Oriental','África Austral','Configuração geral'],
};

export default function AfricanLanguageMenu({onNavigate}:{onNavigate?:()=>void}) {
  const { locale } = useUI();
  const { isFeatureVisible } = useFeatureFlags();
  const [open,setOpen] = useState('');
  const labels=words[locale];
  if(!isFeatureVisible(hub,'nav')) return null;
  const row='flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary';
  const link=(href:string,label:string,note?:string)=>{
    const entry=<NavLink key={href} to={href} onClick={onNavigate}
      className={row+' min-h-11 font-medium aria-[current=page]:text-primary'}>
      {href===hub && <Globe className="h-4 w-4 shrink-0 text-primary" aria-hidden="true"/>}
      <span>{label}</span>
      {note && <span className="ml-auto text-right text-xs text-muted-foreground">{note}</span>}
    </NavLink>;
    return onNavigate ? entry : <DropdownMenuItem key={href} asChild>{entry}</DropdownMenuItem>;
  };
  return <div className="my-1 rounded-xl border border-border/60 bg-primary/[0.03]">
    {link(hub,labels?.[0] ?? 'African Language AI Detector')}
    {regions.map(([region,entries],i)=>{
      const visible=entries.filter(([,slug])=>isFeatureVisible('/'+slug+'-ai-detector','nav'));
      if(!visible.length) return null;
      const expanded=open===region;
      const toggle=()=>setOpen(expanded?'':region);
      const title=<><span>{labels?.[i+1] ?? region}</span><ChevronDown aria-hidden="true" className={'ml-auto h-4 w-4 '+(expanded?'rotate-180':'')}/></>;
      return <div key={region}>
        {onNavigate ? <button type="button" aria-expanded={expanded} onClick={toggle} className={row+' min-h-11'}>{title}</button>
          : <DropdownMenuItem className={row+' cursor-pointer'} aria-expanded={expanded} onSelect={event=>{event.preventDefault();toggle();}}>{title}</DropdownMenuItem>}
        {expanded && <div className="ml-3 border-l border-border">
          {visible.map(([name,slug])=>link('/'+slug+'-ai-detector',name,
            ['swahili','amharic','somali','afrikaans'].includes(slug) ? labels?.[4] ?? 'General settings' : undefined))}
        </div>}
      </div>;
    })}
  </div>;
}
