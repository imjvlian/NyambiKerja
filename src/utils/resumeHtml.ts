import type { professionalProfile } from './professionalProfile';

type Profile = ReturnType<typeof professionalProfile>;

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function resumeHtml(profile: Profile, contact: string[], summary: string, navy = false) {
  const text = (value?: string) => value?.trim() ? '<p>' + escapeHtml(value.trim()) + '</p>' : '';
  const sections = profile.sections.map(section =>
    '<section><h2>' + escapeHtml(section.title) + '</h2>' +
    section.entries.map(row => '<article><h3>' + escapeHtml(row.title) + '</h3>' +
      (row.period ? '<small>' + escapeHtml(row.period) + '</small>' : '') +
      text(row.detail) + '</article>').join('') + '</section>').join('');

  return `<!doctype html><html lang="id"><head><meta charset="utf-8">
  <style>
    @page { size: A4; margin: 16mm; }
    body { margin: 0; color: #172339; font: 11pt/1.5 Arial, sans-serif; overflow-wrap: anywhere; }
    header { border-top: 5px solid #537510; padding-top: 14px; }
    h1 { margin: 0; font-size: 26pt; line-height: 1.15; }
    header p { color: #435269; }
    h2 { border-bottom: 1px solid #bcc9d6; padding-bottom: 4px; margin: 21px 0 9px;
      color: #45610d; font-size: 11pt; text-transform: uppercase; letter-spacing: 1.5px; break-after: avoid; }
    h3 { margin: 0; font-size: 12pt; }
    article { break-inside: avoid; margin: 0 0 10px; }
    p { margin: 4px 0; white-space: pre-wrap; }
    small { color: #53657b; font-size: 10pt; }
    ${navy ? `
    header { border: none; border-left: 6px solid #152b50; padding: 4px 0 4px 18px; }
    h1 { color: #152b50; font-family: Georgia, serif; font-size: 29pt; }
    h2 { color: #152b50; border-bottom: 2px solid #152b50; letter-spacing: 2px; }
    h3 { color: #173c65; }
    article { border-left: 1px solid #a0b8ce; padding-left: 12px; margin-bottom: 14px; }
    ` : ''}
  </style></head><body>
    <header><h1>${escapeHtml(profile.name)}</h1>${text(profile.headline)}${text(contact.filter(Boolean).join('  |  '))}</header>
    ${summary.trim() ? '<h2>Profil</h2>' + text(summary) : ''}
    ${profile.skills.length ? '<h2>Keahlian</h2>' + text(profile.skills.join('   /   ')) : ''}
    ${sections}
  </body></html>`;
}
