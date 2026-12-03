import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Headphones, Building2, FileText, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/db/supabase';

const email = 'info@aidetector.cx';
const canonical = 'https://aidetector.cx/contact';
const title = 'Contact AIDetector.cx | Support, Billing & Partnerships';
const description = 'Contact AIDetector.cx for technical support, account or billing questions, partnerships and content-integrity enquiries. Find our contact form and email address.';
const categories = [
  ['support', 'Technical support'], ['billing', 'Billing and subscription'],
  ['feature', 'Product feedback'], ['partnership', 'Business and partnerships'],
  ['press', 'Press and media'], ['other', 'Other enquiries'],
];
const channels = [
  { icon: Headphones, title: 'Technical support', text: 'Tell us which tool you used, what happened and the approximate time. Include your browser and any error message, but not your password.' },
  { icon: FileText, title: 'Account & billing', text: 'Provide your account email and the relevant invoice or payment reference if available. Never include full card details, PINs or one-time codes.' },
  { icon: Building2, title: 'Business & partnerships', text: 'Describe your organization, intended use, and integration or collaboration needs so we can understand your enquiry.' },
  { icon: Mail, title: 'Editorial & general enquiries', text: 'Share the relevant article URL, correction, accessibility issue, media request or product feedback.' },
];
const initial = { name: '', email: '', category: 'support', subject: '', message: '', website: '' };
const schemas = [
  { '@context': 'https://schema.org', '@type': 'ContactPage', name: title, description, url: canonical, isPartOf: { '@type': 'WebSite', name: 'AIDetector.cx', url: 'https://aidetector.cx/' } },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' }, { '@type': 'ListItem', position: 2, name: 'Contact', item: canonical }] },
];
export default function ContactPage() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const requestId = useRef('');
  const update = (key: keyof typeof initial, value: string) => {
    requestId.current = '';
    setForm(previous => ({ ...previous, [key]: value }));
  };
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setError('');
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 10) {
      setError('Enter your name, email address and a message of at least 10 characters.');
      return;
    }
    busy.current = true;
    setLoading(true);
    try {
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const { data, error: invokeError } = await supabase.functions.invoke('contact-message', { body: { ...form, requestId: requestId.current } });
      if (invokeError || data?.accepted !== true) {
        let status = 0;
        if (invokeError && 'context' in invokeError) status = Number((invokeError.context as Response | undefined)?.status || 0);
        setError(status === 429 ? 'Too many recent requests. Please try again later or email us directly.' : 'We could not confirm submission. Your message is still here. Try again or use the email address below.');
        return;
      }
      setSubmitted(true);
      setForm(initial);
      requestId.current = '';
    } catch {
      setError('We could not confirm submission. Your message is still here. Try again or email us directly.');
    } finally { busy.current = false; setLoading(false); }
  }
  return (
    <MainLayout>
      <PageMeta title={title} description={description} canonicalUrl={canonical} schemas={schemas} />
      <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-16">
          <Breadcrumbs items={[{ label: 'Contact' }]} />
          <div className="mt-8 max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">Support and enquiries</p>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Contact AIDetector.cx</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Get help with our AI detection, writing and content verification tools, or discuss business and editorial enquiries. Choose a topic below and tell us what you need.</p>
            <a href={'mailto:' + email} className="mt-5 inline-flex items-center gap-2 font-semibold text-primary underline"><Mail className="h-5 w-5" aria-hidden="true" />{email}</a>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <h2 className="text-2xl font-bold">How can we help?</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map(({ icon: Icon, title, text }) => <Card key={title}><CardContent className="p-5"><Icon className="mb-3 h-6 w-6 text-primary" aria-hidden="true" /><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p></CardContent></Card>)}
        </div>
      </section>
      <section id="form" className="mx-auto grid max-w-6xl gap-8 px-4 pb-14 md:px-6 lg:grid-cols-[1.6fr_1fr]">
        <Card><CardContent className="p-6 md:p-8">
          <h2 className="text-2xl font-bold">Send us a message</h2>
          <p className="mt-2 text-sm text-muted-foreground">We use your email to respond to your enquiry. Fields marked required must be completed.</p>
          {submitted ? <div className="mt-6 rounded-xl border p-6" role="status"><CheckCircle2 className="mb-3 h-8 w-8 text-primary" aria-hidden="true" /><h3 className="text-lg font-semibold">Message accepted for delivery</h3><p className="mt-2 text-sm text-muted-foreground">Our email provider accepted your message for delivery to the support inbox. This is not a guarantee of a reply or inbox delivery.</p><Button className="mt-4" variant="outline" onClick={() => setSubmitted(false)}>Send another message</Button></div> :
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <fieldset disabled={loading} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label htmlFor="contact-name">Name (required)</Label><Input id="contact-name" autoComplete="name" required maxLength={100} value={form.name} onChange={e => update('name', e.target.value)} /></div>
                <div className="space-y-1.5"><Label htmlFor="contact-email">Email (required)</Label><Input id="contact-email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={e => update('email', e.target.value)} /></div>
              </div>
              <div className="space-y-1.5"><Label htmlFor="contact-category">Topic</Label><select id="contact-category" className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.category} onChange={e => update('category', e.target.value)}>{categories.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
              <div className="space-y-1.5"><Label htmlFor="contact-subject">Subject (optional)</Label><Input id="contact-subject" maxLength={150} value={form.subject} onChange={e => update('subject', e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="contact-message">Message (required)</Label><Textarea id="contact-message" required minLength={10} maxLength={4000} rows={7} value={form.message} onChange={e => update('message', e.target.value)} aria-describedby="contact-privacy" /></div>
              <div className="hidden" aria-hidden="true"><Label htmlFor="contact-website">Leave this field empty</Label><Input id="contact-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e => update('website', e.target.value)} /></div>
              <p id="contact-privacy" className="text-sm leading-relaxed text-muted-foreground">Do not include passwords, payment card details, private documents or sensitive personal information. Your message is sent to our support inbox via our email provider. See our <Link to="/privacy" className="text-primary underline">privacy policy</Link>.</p>
              {error && <p role="alert" className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">{loading ? 'Submitting…' : 'Send message'}</Button>
            </fieldset>
            <p className="text-sm text-muted-foreground">Prefer email? Write directly to <a className="text-primary underline" href={'mailto:' + email}>{email}</a>.</p>
          </form>}
        </CardContent></Card>
        <aside className="space-y-6">
          <div className="rounded-xl border p-6"><h2 className="text-xl font-semibold">Before you contact us</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">You may find an answer in these resources:</p><ul className="mt-4 space-y-3 text-sm">{[['/guides','Help and educational guides'],['/guides/understanding-ai-detection-scores','Understanding detection scores'],['/pricing','Plans and pricing'],['/api/docs','API documentation'],['/services','Products and services'],['/about','About AIDetector.cx']].map(([href,label]) => <li key={href}><Link to={href} className="text-primary underline">{label}</Link></li>)}</ul></div>
          <div className="rounded-xl border p-6"><h2 className="text-xl font-semibold">Questions about a detection result?</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Detection results are probabilistic indicators, not proof of authorship. Include the tool name, relevant settings and the nature of the concern. Do not submit someone else's private writing without permission.</p></div>
          <div className="rounded-xl border p-6"><h2 className="text-xl font-semibold">What happens next?</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">We use the information you provide to review your enquiry. Response time depends on the issue and support availability. If the form is unavailable, you can still reach us by email.</p></div>
        </aside>
      </section>
    </MainLayout>
  );
}
