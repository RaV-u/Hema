import fs from 'node:fs';

const repo = process.env.GITHUB_REPOSITORY || 'TheVicky1/Hema';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const headers = {
  'User-Agent': 'Hema-Contributors-Sync',
  'Accept': 'application/vnd.github.v3+json',
  ...(token ? { 'Authorization': `Bearer ${token}` } : {})
};

function isBot(user) {
  if (!user || !user.login) return true;
  if (user.type === 'Bot') return true;
  if (user.login.endsWith('[bot]')) return true;
  return false;
}

async function fetchAllPages(urlBase) {
  const results = [];
  for (let page = 1; page <= 20; page++) {
    const sep = urlBase.includes('?') ? '&' : '?';
    const res = await fetch(`${urlBase}${sep}per_page=100&page=${page}`, { headers });
    if (!res.ok) break;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) break;
    results.push(...data);
    if (data.length < 100) break;
  }
  return results;
}

async function fetchAllContributors() {
  const map = new Map();

  // 1. Fetch all direct commit contributors (paginated)
  const contribs = await fetchAllPages(`https://api.github.com/repos/${repo}/contributors`);
  for (const c of contribs) {
    if (isBot(c)) continue;
    map.set(c.login.toLowerCase(), {
      login: c.login,
      id: c.id,
      avatar_url: c.avatar_url || `https://github.com/${c.login}.png?size=128`,
      html_url: c.html_url || `https://github.com/${c.login}`,
      score: c.contributions || 1
    });
  }

  // 2. Fetch all merged PR authors (paginated; catches newly merged PRs before /contributors cache updates)
  const prs = await fetchAllPages(`https://api.github.com/repos/${repo}/pulls?state=closed`);
  for (const pr of prs) {
    if (!pr.merged_at || isBot(pr.user)) continue;
    const key = pr.user.login.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        login: pr.user.login,
        id: pr.user.id,
        avatar_url: pr.user.avatar_url || `https://github.com/${pr.user.login}.png?size=128`,
        html_url: pr.user.html_url || `https://github.com/${pr.user.login}`,
        score: 1
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.score - a.score);
}

function buildContributorsBlock(contributors) {
  const count = contributors.length;
  const cols = 4;
  const rows = [];

  for (let i = 0; i < contributors.length; i += cols) {
    const slice = contributors.slice(i, i + cols);
    const cells = slice.map((c) => (
      `      <td align="center">\n` +
      `        <a href="${c.html_url}">\n` +
      `          <img src="${c.avatar_url}&s=128" width="64px;" alt="@${c.login}" style="border-radius: 50%;" /><br />\n` +
      `          <sub><b>@${c.login}</b></sub>\n` +
      `        </a>\n` +
      `      </td>`
    ));
    rows.push(`    <tr>\n${cells.join('\n')}\n    </tr>`);
  }

  return [
    `<!-- CONTRIBUTORS-START -->`,
    `<div align="center">`,
    ``,
    `[![Contributors Count](https://img.shields.io/badge/Contributors-${count}-E11D48?style=for-the-badge&logo=github&logoColor=white)](https://github.com/${repo}/graphs/contributors)`,
    ``,
    `<table>`,
    `  <tbody>`,
    ...rows,
    `  </tbody>`,
    `</table>`,
    ``,
    `*A huge thank you to all ${count} active contributors who have helped build the HEMA platform!*`,
    ``,
    `</div>`,
    `<!-- CONTRIBUTORS-END -->`
  ].join('\n');
}

function updateFile(filePath, block) {
  if (!fs.existsSync(filePath)) return false;
  const content = fs.readFileSync(filePath, 'utf8');
  const startMarker = '<!-- CONTRIBUTORS-START -->';
  const endMarker = '<!-- CONTRIBUTORS-END -->';
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    console.warn(`Markers not found in ${filePath}, skipping.`);
    return false;
  }

  const updated =
    content.slice(0, startIdx) +
    block +
    content.slice(endIdx + endMarker.length);

  if (updated === content) {
    console.log(`No changes needed in ${filePath}`);
    return false;
  }

  fs.writeFileSync(filePath, updated, 'utf8');
  console.log(`✔ Updated ${filePath}`);
  return true;
}

async function run() {
  const contributors = await fetchAllContributors();
  console.log(`Found ${contributors.length} active human contributors: ${contributors.map(c => c.login).join(', ')}`);
  const block = buildContributorsBlock(contributors);

  updateFile('README.md', block);
  updateFile('CONTRIBUTORS.md', block);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

