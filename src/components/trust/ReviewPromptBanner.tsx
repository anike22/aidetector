import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { chromeListing, verifiedProfiles } from '@/lib/trustEvidence';

type Props = { headingId: string; onSnooze: () => void; onOpen: () => void };

export default function ReviewPromptBanner({ headingId, onSnooze, onOpen }: Props) {
  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-border bg-muted/30 p-4">
      <h3 id={headingId} className="flex items-center gap-2 text-sm font-semibold">
        <MessageSquare aria-hidden="true" className="h-4 w-4" />
        How was your experience with AIDetector.cx?
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">Share feedback about your scan or review the Chrome extension if you’ve used it.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <Link className="inline-flex min-h-10 items-center font-semibold underline underline-offset-4" to="/contact" onClick={onOpen}>Share feedback</Link>
        <a className="inline-flex min-h-10 items-center font-semibold underline underline-offset-4" href={chromeListing} target="_blank" rel="noopener noreferrer" onClick={onOpen}>
          Review the Chrome extension (opens in a new tab)
        </a>
        {verifiedProfiles.map(profile => profile.reviewUrl && (
          <a key={profile.name} className="inline-flex min-h-10 items-center font-semibold underline underline-offset-4" href={profile.reviewUrl} target="_blank" rel="noopener noreferrer" onClick={onOpen}>
            Review on {profile.name} (opens in a new tab)
          </a>
        ))}
        <button className="min-h-10 underline underline-offset-4" type="button" onClick={onSnooze}>Maybe later</button>
      </div>
    </section>
  );
}
