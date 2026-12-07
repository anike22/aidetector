import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

// Public feature landing pages remain crawlable. Workspace-specific records,
// collaboration sessions, and account areas stay outside the search index.
const privateRoute = /^\/(admin|dashboard|account|settings|security|auth|signup|register|reset-password|payment-success|payment-cancel|document-workspace|seo-dashboard|seo-projects|seo-agent|prospecting|workspaces|reports(?!\/shared(?:\/|$))|notifications|activity|classrooms|referrals|affiliates|partner|rewards|webhooks)(\/|$)|^\/humanizer\/(history|processing|alternatives|result)(\/|$)|^\/api\/dashboard(\/|$)|^\/authorship\/(dashboard|profile|records)(\/|$)|^\/verified-authorship\/(register|profile|[^/]+\/(manage|certificate))(\/|$)/;
const privateEssayRoute = /^\/essay-studio\/(?!templates(?:\/|$)).+/;

export default function RouteIndexing() {
  const { pathname } = useLocation();
  return privateRoute.test(pathname) || /^\/content-studio\/.+/.test(pathname) || privateEssayRoute.test(pathname) || /^\/organizations\/.+/.test(pathname) ? (
    <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
  ) : null;
}
