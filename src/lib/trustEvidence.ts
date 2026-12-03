export const chromeListing = 'https://chromewebstore.google.com/detail/aidetectorcx-ai-detector/bipkiipijfoiigmlbcgkcaoimeffhala';
export const methodologyPath = '/research/dual-engine-detection-methodology';
export const benchmarkPath = '/research/ai-detection-accuracy-tests';
export const policyLinks = [
  { label: 'Data retention policy', href: '/privacy#data-retention' },
  { label: 'Request a DPA', href: 'mailto:privacy@aidetector.cx?subject=Data%20Processing%20Addendum' },
  { label: 'Report a service issue', href: '/contact' },
];

type Profile = { name: string; url: string; verified: boolean; reviewUrl?: string };
export const profiles: Profile[] = [
  { name: 'Chrome Web Store', url: chromeListing, verified: true },
  { name: 'G2', url: 'https://www.g2.com', verified: false }, // TODO: Replace with live profile URL
  { name: 'Trustpilot', url: 'https://www.trustpilot.com', verified: false }, // TODO: Replace with live profile URL
  { name: 'Product Hunt', url: 'https://www.producthunt.com', verified: false }, // TODO: Replace with live profile URL
  { name: 'BetaList', url: 'https://betalist.com', verified: false }, // TODO: Replace with live profile URL
  { name: 'LinkedIn', url: 'https://www.linkedin.com', verified: false }, // TODO: Replace with live profile URL
];

export const verifiedProfiles = profiles.filter(profile => profile.verified);
export const organizationId = 'https://aidetector.cx/#organization';
const organization = { '@id': organizationId };

export const applicationEntity = {
  '@id': 'https://aidetector.cx/#software',
  '@type': 'SoftwareApplication',
  name: 'AIDetector.cx',
  url: 'https://aidetector.cx/',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Web',
  author: organization,
  publisher: organization,
  sameAs: verifiedProfiles.map(profile => profile.url),
};

export const organizationEntity = {
  ...organization,
  '@type': 'Organization',
  name: 'AIDetector.cx',
  url: 'https://aidetector.cx/',
  logo: 'https://aidetector.cx/brand/aidetector-icon.png',
};
