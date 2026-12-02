import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

export const ALLOWED_TYPES = new Set(['skill', 'plugin', 'mcp', 'workflow']);
export const ALLOWED_CATEGORIES = new Set([
  'coding',
  'testing',
  'devops',
  'docs',
  'data',
  'productivity',
]);
export const ALLOWED_COMPATIBILITY = new Set([
  'Claude Code',
  'Cursor',
  'Antigravity',
  'VS Code',
  'CLI',
]);

const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const GITHUB_HANDLE_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const ALLOWED_MANIFEST_KEYS = new Set([
  'id',
  'name',
  'version',
  'summary',
  'description',
  'type',
  'category',
  'author',
  'license',
  'compatibility',
  'tags',
  'install',
  'repository',
  'homepage',
  'updatedAt',
  'featured',
]);

function isNonEmptyString(value, min = 1, max = Infinity) {
  return typeof value === 'string' && value.trim().length >= min && value.length <= max;
}

function isValidHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateManifest(manifest, folderName) {
  const errors = [];

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return ['manifest.json 必須為 JSON 物件'];
  }

  for (const key of Object.keys(manifest)) {
    if (!ALLOWED_MANIFEST_KEYS.has(key)) {
      errors.push(`未知欄位 "${key}"`);
    }
  }

  if (!isNonEmptyString(manifest.id, 2, 64) || !KEBAB_RE.test(manifest.id)) {
    errors.push('欄位 "id" 必須為 2-64 字元的 kebab-case 字串');
  } else if (folderName && manifest.id !== folderName) {
    errors.push(`欄位 "id" (${manifest.id}) 必須與資料夾名稱 (${folderName}) 一致`);
  }

  if (!isNonEmptyString(manifest.name, 2, 80)) {
    errors.push('欄位 "name" 必須為 2-80 字元的字串');
  }

  if (typeof manifest.version !== 'string' || !SEMVER_RE.test(manifest.version)) {
    errors.push('欄位 "version" 必須符合 SemVer 格式（例如 1.0.0）');
  }

  if (!isNonEmptyString(manifest.summary, 10, 160)) {
    errors.push('欄位 "summary" 必須為 10-160 字元的字串');
  }

  if (!isNonEmptyString(manifest.description, 20, 2000)) {
    errors.push('欄位 "description" 必須為 20-2000 字元的字串');
  }

  if (!ALLOWED_TYPES.has(manifest.type)) {
    errors.push(`欄位 "type" 必須為：${[...ALLOWED_TYPES].join(', ')}`);
  }

  if (!ALLOWED_CATEGORIES.has(manifest.category)) {
    errors.push(`欄位 "category" 必須為：${[...ALLOWED_CATEGORIES].join(', ')}`);
  }

  if (!manifest.author || typeof manifest.author !== 'object' || Array.isArray(manifest.author)) {
    errors.push('欄位 "author" 必須為物件（含 name 與 github）');
  } else {
    if (!isNonEmptyString(manifest.author.name, 1, 80)) {
      errors.push('欄位 "author.name" 不可為空');
    }
    if (
      typeof manifest.author.github !== 'string' ||
      !GITHUB_HANDLE_RE.test(manifest.author.github)
    ) {
      errors.push('欄位 "author.github" 必須為有效的 GitHub 使用者名稱');
    }
  }

  if (!isNonEmptyString(manifest.license, 2, 40)) {
    errors.push('欄位 "license" 必須為 2-40 字元的授權名稱（例如 MIT）');
  }

  if (!Array.isArray(manifest.compatibility) || manifest.compatibility.length === 0) {
    errors.push('欄位 "compatibility" 必須為至少包含一個平台的陣列');
  } else {
    const seen = new Set();
    for (const target of manifest.compatibility) {
      if (!ALLOWED_COMPATIBILITY.has(target)) {
        errors.push(`"compatibility" 包含未支援的平台 "${target}"`);
      }
      if (seen.has(target)) {
        errors.push(`"compatibility" 包含重複項目 "${target}"`);
      }
      seen.add(target);
    }
  }

  if (!Array.isArray(manifest.tags) || manifest.tags.length === 0 || manifest.tags.length > 8) {
    errors.push('欄位 "tags" 必須為 1-8 個 kebab-case 標籤的陣列');
  } else {
    const seen = new Set();
    for (const tag of manifest.tags) {
      if (!isNonEmptyString(tag, 2, 32) || !KEBAB_RE.test(tag)) {
        errors.push(`標籤 "${tag}" 必須為 2-32 字元的 kebab-case`);
      }
      if (seen.has(tag)) {
        errors.push(`標籤 "${tag}" 重複`);
      }
      seen.add(tag);
    }
  }

  if (!manifest.install || typeof manifest.install !== 'object' || Array.isArray(manifest.install)) {
    errors.push('欄位 "install" 必須為物件（至少含 command）');
  } else {
    if (!isNonEmptyString(manifest.install.command, 4, 300)) {
      errors.push('欄位 "install.command" 必須為 4-300 字元的指令');
    }
    if (
      manifest.install.manual !== undefined &&
      (typeof manifest.install.manual !== 'string' || manifest.install.manual.length > 500)
    ) {
      errors.push('欄位 "install.manual" 必須為不超過 500 字元的字串');
    }
  }

  if (manifest.repository !== undefined && !isValidHttpUrl(manifest.repository)) {
    errors.push('欄位 "repository" 必須為有效的 http/https URL');
  }

  if (manifest.homepage !== undefined && !isValidHttpUrl(manifest.homepage)) {
    errors.push('欄位 "homepage" 必須為有效的 http/https URL');
  }

  if (manifest.updatedAt !== undefined) {
    if (typeof manifest.updatedAt !== 'string' || !DATE_RE.test(manifest.updatedAt)) {
      errors.push('欄位 "updatedAt" 必須為 YYYY-MM-DD 格式');
    }
  }

  if (manifest.featured !== undefined && typeof manifest.featured !== 'boolean') {
    errors.push('欄位 "featured" 必須為布林值');
  }

  return errors;
}

export function validatePluginsDir(pluginsDir = path.join(ROOT_DIR, 'plugins')) {
  const results = {
    valid: true,
    plugins: [],
    errors: [],
  };

  if (!fs.existsSync(pluginsDir)) {
    results.valid = false;
    results.errors.push(`找不到套件目錄：${pluginsDir}`);
    return results;
  }

  const entries = fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (entries.length === 0) {
    results.valid = false;
    results.errors.push('plugins/ 目錄下至少需要包含一個套件');
    return results;
  }

  const seenIds = new Set();

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      results.valid = false;
      results.errors.push(`plugins/${entry.name} 應為資料夾，不應放置散落檔案`);
      continue;
    }

    const folderName = entry.name;
    const pluginPath = path.join(pluginsDir, folderName);
    const manifestPath = path.join(pluginPath, 'manifest.json');
    const skillPath = path.join(pluginPath, 'SKILL.md');
    const pluginErrors = [];

    if (!KEBAB_RE.test(folderName)) {
      pluginErrors.push(`資料夾名稱 "${folderName}" 必須為 kebab-case`);
    }

    if (!fs.existsSync(manifestPath)) {
      pluginErrors.push('缺少 manifest.json');
    }

    if (!fs.existsSync(skillPath)) {
      pluginErrors.push('缺少 SKILL.md');
    } else {
      const skillContent = fs.readFileSync(skillPath, 'utf8').trim();
      if (skillContent.length < 20) {
        pluginErrors.push('SKILL.md 內容過短（至少需 20 字元）');
      }
    }

    let manifest = null;
    if (fs.existsSync(manifestPath)) {
      try {
        manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        pluginErrors.push(...validateManifest(manifest, folderName));
        if (manifest && typeof manifest.id === 'string') {
          if (seenIds.has(manifest.id)) {
            pluginErrors.push(`重複的套件 ID："${manifest.id}"`);
          }
          seenIds.add(manifest.id);
        }
      } catch (err) {
        pluginErrors.push(`manifest.json JSON 解析失敗：${err.message}`);
      }
    }

    if (pluginErrors.length > 0) {
      results.valid = false;
      for (const msg of pluginErrors) {
        results.errors.push(`[${folderName}] ${msg}`);
      }
    } else {
      results.plugins.push({
        folderName,
        manifest,
        skillMarkdown: fs.readFileSync(skillPath, 'utf8'),
      });
    }
  }

  return results;
}

function parseCliDir(argv) {
  const idx = argv.indexOf('--dir');
  if (idx !== -1 && argv[idx + 1]) {
    return path.resolve(argv[idx + 1]);
  }
  return path.join(ROOT_DIR, 'plugins');
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const targetDir = parseCliDir(process.argv.slice(2));
  const report = validatePluginsDir(targetDir);
  if (!report.valid) {
    console.error('❌ 市集套件驗證失敗：');
    for (const err of report.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(`✅ 驗證通過：共 ${report.plugins.length} 個套件符合規範。`);
}
