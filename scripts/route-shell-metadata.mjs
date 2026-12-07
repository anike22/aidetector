// Exact routes identified in the December 3 duplicate-title audit. These are client entries, not new indexable landing pages.
export const routeShellMetadata = new Map([
  ["/press", { title: "AIDetector.cx Press & Media | Media Resources", noindex: false }],
  ["/organizations/manage", { title: "Manage Organizations | AIDetector.cx", noindex: true }],
  ["/signup", { title: "Create Your Account | AIDetector.cx", noindex: true }],
  ["/dashboard", { title: "Account Dashboard | AIDetector.cx", noindex: true }],
  ["/authorship/profile", { title: "Author Profile & Attestation | AIDetector.cx", noindex: true }],
  ["/community", { title: "Community Forum | AIDetector.cx", noindex: false }],
  ["/integrations", { title: "Integration Hub | AIDetector.cx", noindex: false }],
  ["/careers", { title: "Careers | AIDetector.cx", noindex: false }],
  ["/apps", { title: "Apps Marketplace | AIDetector.cx", noindex: false }],
  ["/case-studies", { title: "Research & Case Studies | AIDetector.cx", noindex: false }],
  ["/verified-authorship/verify", { title: "Verify Authorship | Public Verification Portal | AIDetector.cx", noindex: false }],
  ["/security", { title: "Security Center | AIDetector.cx", noindex: true }],
  ["/content-studio/workspace", { title: "Content Studio Workspace | AIDetector.cx", noindex: true }],
  ["/verified-authorship/register", { title: "Register Authorship | AIDetector.cx", noindex: true }],
  ["/developer", { title: "Developer Portal | AIDetector.cx", noindex: false }],
  ["/api/dashboard", { title: "API Dashboard | AIDetector.cx", noindex: true }],
  ["/settings/preferences", { title: "Communication Preferences | AIDetector.cx", noindex: true }],
  ["/newsletter", { title: "Newsletter | AIDetector.cx", noindex: false }],
  ["/reset-password", { title: "Reset Password | AIDetector.cx", noindex: true }],
  ["/authorship/dashboard", { title: "Authorship Dashboard | AIDetector.cx", noindex: true }],
]);
export const routeShellDestination = route => `/route-shells${route}.html`;
