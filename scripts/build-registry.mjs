import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT_DIR, validatePluginsDir } from './validate.mjs';

const __filename = fileURLToPath(import.meta.url);

const TYPE_LABELS = {
  skill: 'Skill',
  plugin: 'Plugin',
  mcp: 'MCP',
  workflow: 'Workflow',
};

const CATEGORY_LABELS = {
  coding: '程式開發',
  testing: '測試品質',
  devops: 'DevOps',
  docs: '文件生成',
  data: '資料與 SQL',
  productivity: '效率協作',
};

export function buildRegistry({
  rootDir = ROOT_DIR,
  pluginsDir = path.join(rootDir, 'plugins'),
  writeFiles = true,
} = {}) {
  const report = validatePluginsDir(pluginsDir);
  if (!report.valid) {
    const details = report.errors.map((e) => `  - ${e}`).join('\n');
    throw new Error(`驗證失敗，中止建置：\n${details}`);
  }

  const items = report.plugins
    .map(({ folderName, manifest, skillMarkdown }) => ({
      ...manifest,
      featured: Boolean(manifest.featured),
      updatedAt: manifest.updatedAt || new Date().toISOString().slice(0, 10),
      paths: {
        manifest: `plugins/${folderName}/manifest.json`,
        skill: `plugins/${folderName}/SKILL.md`,
      },
      skillMarkdown,
    }))
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name, 'en');
    });

  const categories = [...new Set(items.map((item) => item.category))].sort();
  const types = [...new Set(items.map((item) => item.type))].sort();
  const compatibilities = [
    ...new Set(items.flatMap((item) => item.compatibility)),
  ].sort();

  const registry = {
    schemaVersion: '1.0.0',
    name: 'AgentHub Market',
    description: 'Git-based AI Agent / Plugin / Skill Marketplace Registry',
    generatedAt: new Date().toISOString(),
    stats: {
      total: items.length,
      categories: categories.length,
      types: types.length,
    },
    facets: {
      categories,
      types,
      compatibilities,
    },
    items,
  };

  if (writeFiles) {
    const registryPath = path.join(rootDir, 'registry', 'marketplace.json');
    const docsDataPath = path.join(rootDir, 'docs', 'data', 'marketplace.json');

    fs.mkdirSync(path.dirname(registryPath), { recursive: true });
    fs.mkdirSync(path.dirname(docsDataPath), { recursive: true });

    const serialized = `${JSON.stringify(registry, null, 2)}\n`;
    fs.writeFileSync(registryPath, serialized, 'utf8');
    fs.writeFileSync(docsDataPath, serialized, 'utf8');

    updateReadmeTable(path.join(rootDir, 'README.md'), items);
  }

  return registry;
}

function updateReadmeTable(readmePath, items) {
  if (!fs.existsSync(readmePath)) return;

  const startMarker = '<!-- MARKETPLACE:START -->';
  const endMarker = '<!-- MARKETPLACE:END -->';
  const content = fs.readFileSync(readmePath, 'utf8');
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return;

  const rows = items.map((item) => {
    const badge = item.featured ? ' ★' : '';
    const typeLabel = TYPE_LABELS[item.type] || item.type;
    const catLabel = CATEGORY_LABELS[item.category] || item.category;
    const link = `[${item.name}](./${item.paths.skill})${badge}`;
    return `| ${link} | \`${typeLabel}\` | ${catLabel} | \`v${item.version}\` | ${item.summary} |`;
  });

  const table = [
    startMarker,
    '',
    '| 名稱 | 類型 | 分類 | 版本 | 簡介 |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...rows,
    '',
    endMarker,
  ].join('\n');

  const updated =
    content.slice(0, startIdx) + table + content.slice(endIdx + endMarker.length);
  fs.writeFileSync(readmePath, updated, 'utf8');
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  try {
    const registry = buildRegistry();
    console.log(
      `✅ 索引建置完成：共 ${registry.stats.total} 個套件已寫入 registry/marketplace.json、docs/data/marketplace.json 並同步更新 README.md。`
    );
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}
