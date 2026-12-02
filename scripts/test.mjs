import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateManifest, validatePluginsDir } from './validate.mjs';
import { buildRegistry } from './build-registry.mjs';

function makeValidManifest(overrides = {}) {
  return {
    id: 'sample-skill',
    name: 'Sample Skill',
    version: '1.0.0',
    summary: '這是一個用於自動化測試的範例技能簡介。',
    description: '這是一個完整的測試描述，用來驗證 manifest schema 檢查邏輯是否正確運作。',
    type: 'skill',
    category: 'coding',
    author: {
      name: 'Tester',
      github: 'tester-dev',
    },
    license: 'MIT',
    compatibility: ['Claude Code', 'Cursor'],
    tags: ['testing', 'sample'],
    install: {
      command: 'npx agenthub add sample-skill',
    },
    updatedAt: '2026-12-01',
    featured: false,
    ...overrides,
  };
}

test('現行 plugins/ 目錄中的所有套件皆通過驗證', () => {
  const report = validatePluginsDir();
  assert.equal(report.valid, true, `驗證失敗：\n${report.errors.join('\n')}`);
  assert.ok(report.plugins.length >= 6, '應至少包含 6 個範例套件');
});

test('buildRegistry 能正確產出索引結構且 featured 項目排在前面', () => {
  const registry = buildRegistry({ writeFiles: false });
  assert.equal(registry.schemaVersion, '1.0.0');
  assert.equal(registry.stats.total, registry.items.length);
  assert.ok(registry.items[0].featured, 'featured 套件應優先排序');
  for (const item of registry.items) {
    assert.ok(item.skillMarkdown.length > 0, `${item.id} 應包含 skillMarkdown`);
    assert.ok(item.paths.manifest.endsWith('manifest.json'));
  }
});

test('validateManifest 應攔截 ID 與資料夾名稱不符', () => {
  const errors = validateManifest(makeValidManifest({ id: 'other-id' }), 'sample-skill');
  assert.ok(errors.some((e) => e.includes('資料夾名稱')));
});

test('validateManifest 應攔截無效 SemVer、非法分類與未知欄位', () => {
  const errors = validateManifest(
    makeValidManifest({
      version: 'v1.0',
      category: 'unknown-cat',
      extraField: true,
    }),
    'sample-skill'
  );
  assert.ok(errors.some((e) => e.includes('SemVer')));
  assert.ok(errors.some((e) => e.includes('category')));
  assert.ok(errors.some((e) => e.includes('未知欄位')));
});

test('validatePluginsDir 應攔截缺少 SKILL.md 的套件目錄', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agenthub-test-'));
  try {
    const pluginDir = path.join(tmpDir, 'sample-skill');
    fs.mkdirSync(pluginDir, { recursive: true });
    fs.writeFileSync(
      path.join(pluginDir, 'manifest.json'),
      JSON.stringify(makeValidManifest(), null, 2)
    );

    const report = validatePluginsDir(tmpDir);
    assert.equal(report.valid, false);
    assert.ok(report.errors.some((e) => e.includes('缺少 SKILL.md')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
