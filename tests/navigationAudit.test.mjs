import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const files = readdirSync('src', { recursive: true })
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => /\.tsx?$/.test(file));
const read = file => readFileSync('src/' + file, 'utf8');
const screens = files.filter(file => file.startsWith('app/') && file.endsWith('.tsx') && !file.endsWith('/_layout.tsx'));
const paths = new Set(screens.map(file => file.slice(3, -4).replace(/\/index$/, '') || '/'));
const groups = ['(jobseeker)', '(employer)', '(admin)', '(auth)', '(legal)'];

function walk(node, inspect) {
  inspect(node);
  ts.forEachChild(node, child => walk(child, inspect));
}

test('Setiap tab terdaftar memiliki layar dan setiap tab utama terdaftar', () => {
  for (const group of groups.slice(0, 3)) {
    const layout = read('app/' + group + '/_layout.tsx');
    const tabs = [...layout.matchAll(/<Tabs\.Screen\s+name="([^"]+)"/g)].map(m => m[1]);
    assert.ok(tabs.includes('index'), group);
    assert.equal(new Set(tabs).size, tabs.length, group);
    for (const tab of tabs) assert.ok(screens.includes('app/' + group + '/' + tab + '.tsx'), group + '/' + tab);
    if (group === '(admin)') continue;
    const visible = layout.match(/visibleNames=\{\[([^\]]+)\]/)?.[1];
    assert.ok(visible, group);
    for (const [, name] of visible.matchAll(/['"]([^'"]+)['"]/g)) assert.ok(tabs.includes(name), name);
  }
});

test('Tujuan internal statis tersedia dan layar peran tidak menautkan grup peran lain', () => {
  for (const file of files) {
    const tree = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest);
    const owner = groups.find(group => file.startsWith('app/' + group + '/'));
    walk(tree, node => {
      if (!ts.isStringLiteralLike(node)) return;
      const path = node.text.split(/[?#]/)[0];
      if (!/^\/[\w/()[\].-]*$/.test(path) || path.startsWith('/functions/')) return;
      assert.ok(paths.has(path), file + ' → ' + path);
      const target = groups.find(group => path === '/' + group || path.startsWith('/' + group + '/'));
      if (owner && target && owner !== '(legal)' && target !== '(legal)') {
        assert.equal(target, owner, file + ' → ' + path);
      }
    });
  }
});

test('Akses layar utama sesuai pembagian peran dan halaman publik', () => {
  const expected = new Map();
  for (const [guard, names] of [
    ['isGuest', ['index', '(auth)']],
    ['isJobSeeker', ['(jobseeker)', 'certificate', 'job-preferences', 'profile-preview', 'freelancer-boost', 'create-resume']],
    ['isEmployer', ['(employer)']],
    ['isAdmin', ['(admin)', 'admin-boost']],
    ['isEmployer || isJobSeeker', ['projects', 'conversation/[id]']],
    ['isJobSeeker || isEmployer || isAdmin', ['change-password', 'delete-account']],
    ['public', ['(legal)']],
  ]) for (const name of names) expected.set(name, guard);
  const tree = ts.createSourceFile('_layout.tsx', read('app/_layout.tsx'), ts.ScriptTarget.Latest, true);
  const actual = new Map();
  walk(tree, node => {
    if (!ts.isJsxSelfClosingElement(node) || node.tagName.getText() !== 'Stack.Screen') return;
    const name = node.attributes.properties.find(p => p.name?.text === 'name')?.initializer?.text;
    const parent = node.parent.openingElement;
    const guard = parent.attributes.properties.find(p => p.name?.text === 'guard')?.initializer?.expression;
    assert.ok(!actual.has(name), name);
    actual.set(name, guard?.getText() ?? 'public');
  });
  assert.deepEqual(actual, expected);
  for (const file of screens) {
    const name = file.slice(4, -4);
    assert.ok(expected.has(name.startsWith('(') ? name.split('/')[0] : name), file);
  }
});
