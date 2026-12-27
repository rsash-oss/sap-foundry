export interface ParsedSource {
  kind: 'github' | 'sap-blog' | 'sap-arch' | 'sap-help' | 'sap-official';
  badge: string;
  primaryText: string;
  secondaryText?: string;
  url: string;
}

export function parseSourceMeta(label: string, url?: string): ParsedSource {
  const safeUrl = url || '';

  // Match exact GitHub repo + file path: https://github.com/ORG/REPO/blob/BRANCH/PATH
  const ghBlob = safeUrl.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/[^/]+\/(.+)$/);
  if (ghBlob) {
    const repo = ghBlob[1];
    const filePath = ghBlob[2];
    const segments = filePath.split('/');
    const fileName = segments[segments.length - 1];
    const displayFile =
      fileName.toLowerCase() === 'readme.md' && segments.length > 1
        ? `${segments.slice(-2).join('/')}`
        : fileName;

    return {
      kind: 'github',
      badge: 'GitHub',
      primaryText: repo,
      secondaryText: displayFile,
      url: safeUrl,
    };
  }

  // Fallback for any GitHub URL
  const ghRoot = safeUrl.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)/);
  if (ghRoot) {
    return {
      kind: 'github',
      badge: 'GitHub',
      primaryText: ghRoot[1],
      secondaryText: label,
      url: safeUrl,
    };
  }

  if (safeUrl.includes('community.sap.com/')) {
    return {
      kind: 'sap-blog',
      badge: 'SAP Blog',
      primaryText: label.replace(/^SAP Community Official Blog:\s*/i, '').replace(/^SAP Official Blog:\s*/i, ''),
      url: safeUrl,
    };
  }

  if (safeUrl.includes('architecture.learning.sap.com/')) {
    return {
      kind: 'sap-arch',
      badge: 'SAP Arch',
      primaryText: label.replace(/^SAP Architecture Center\s*·\s*/i, ''),
      url: safeUrl,
    };
  }

  if (safeUrl.includes('help.sap.com/')) {
    return {
      kind: 'sap-help',
      badge: 'SAP Help',
      primaryText: label.replace(/^SAP Help\s*·\s*/i, ''),
      url: safeUrl,
    };
  }

  return {
    kind: 'sap-official',
    badge: 'SAP Doc',
    primaryText: label,
    url: safeUrl,
  };
}
