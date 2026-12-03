import { BadgeCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { policyLinks } from '@/lib/trustEvidence';

export type VerifiedTestimonial = {
  name: string;
  role: string;
  institutionOrCompany: string;
  verifiedBadge: true;
  quote: string;
};

export default function TestimonialsAndEntitySection({ testimonials = [] }: { testimonials?: VerifiedTestimonial[] }) {
  if (!testimonials.length) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6" aria-labelledby="testimonial-heading">
      <h2 id="testimonial-heading" className="text-2xl font-bold">What users say</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {testimonials.map(person => (
          <figure key={person.name + person.institutionOrCompany} className="rounded-xl border border-border bg-card p-5">
            <blockquote className="text-sm leading-relaxed">“{person.quote}”</blockquote>
            <figcaption className="mt-3 text-sm">
              <span className="font-semibold">{person.name}</span>
              <p className="text-muted-foreground">{person.role} · {person.institutionOrCompany}</p>
              {person.verifiedBadge && <span className="mt-2 inline-flex items-center gap-1"><BadgeCheck aria-hidden="true" className="h-4 w-4" /> Verified user</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function EntityPolicyLinks() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {policyLinks.map(({ label, href }) => (
        <li key={href}>
          {href.startsWith('/') ? <Link className="hover:underline" to={href}>{label}</Link> : <a className="hover:underline" href={href}>{label}</a>}
        </li>
      ))}
    </ul>
  );
}
