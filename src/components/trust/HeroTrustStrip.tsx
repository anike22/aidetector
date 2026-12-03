import { Chrome, Layers, ShieldCheck } from 'lucide-react';
import { policyLinks, verifiedProfiles } from '@/lib/trustEvidence';

const pillClass = 'inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground underline-offset-4 hover:underline';

export default function HeroTrustStrip() {
  return (
    <nav aria-label="Product trust and listings" className="mt-4 flex flex-wrap justify-center gap-2">
      <a className={pillClass} href={policyLinks[0].href}>
        <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
        Data retention policy
      </a>
      <a className={pillClass} href={policyLinks[1].href}>Request a DPA</a>
      <a className={pillClass} href="#benchmark-methodology">
        <Layers aria-hidden="true" className="h-4 w-4 shrink-0" />
        Dual-engine methodology
      </a>
      {verifiedProfiles.map(profile => (
        <a key={profile.name} className={pillClass} href={profile.url}>
          {profile.name === 'Chrome Web Store' && <Chrome aria-hidden="true" className="h-4 w-4 shrink-0" />}
          {profile.name}
        </a>
      ))}
    </nav>
  );
}
