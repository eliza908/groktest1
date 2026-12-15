const HOSTS: { root: string; label: string }[] = [
  { root: "asimplemodel.com", label: "A Simple Model" },
  { root: "sec.gov", label: "SEC EDGAR" },
  { root: "corporatefinanceinstitute.com", label: "CFI" },
  { root: "mergersandinquisitions.com", label: "Mergers and Inquisitions" },
  { root: "macabacus.com", label: "Macabacus" },
  { root: "adventuresincre.com", label: "A.CRE" },
  { root: "stern.nyu.edu", label: "Damodaran" },
  { root: "tvmcalcs.com", label: "TVMCalcs" },
  { root: "khanacademy.org", label: "Khan Academy" },
  { root: "breakingintowallstreet.com", label: "Breaking Into Wall Street" },
  { root: "wallstreetprep.com", label: "Wall Street Prep" },
  { root: "tntech.edu", label: "Tennessee Tech" },
];

function hostIs(host: string, root: string): boolean {
  return host === root || host.endsWith(`.${root}`);
}

export function safeHttpUrl(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  return trimmed;
}

export function linkLabel(href: string): string {
  let host = "";
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    return "Resource";
  }
  const known = HOSTS.find((item) => hostIs(host, item.root));
  if (known) return known.label;
  return host.replace(/^www\./, "");
}
