// Estrae i testi traducibili (chiavi = testo italiano) dal codice. Usato dal test e da `node scripts/i18n-keys.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..',
);
const DIRS = ['core', 'electron', 'src'];
/** File di dati in cui TUTTI i testi sono chiavi (registri di etichette, suggerimenti). */
const DATA_FILES = new Set(['core/vault/hints.ts', 'core/strength.ts']);
/** File in cui sono chiavi le stringhe con almeno una parola (tabelle di messaggi). */
const SPACED_FILES = new Set(['electron/errors.ts']);
/** Proprietà di oggetto (registro dei tipi di voce) i cui valori testuali sono chiavi. */
const DATA_PROPS = new Set(['label', 'description', 'nameLabel', 'placeholder']);
const CALLS = new Set(['t', 'tr', 'bad', 'msg']);
/** `bad()` produce messaggi per l'utente solo in questi file (altrove sono errori interni). */
const BAD_FILES = new Set(['core/vault/model.ts', 'core/generator.ts', 'core/passphrase.ts']);
const REASON_FILES = new Set(['core/csv.ts', 'electron/vault-service.ts']);
/** Testi tradotti che il codice non passa a t()/tr() con un letterale (es. scelti con una condizione). */
const EXTRA_KEYS = [
  'dati non validi',
  'Master password attuale errata: non è stato cambiato nulla.',
];
const ERR_CLASSES = new Set(['AppError', 'VaultError']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name) && !/wordlist|locales/.test(p)) out.push(p);
  }
  return out;
}

const lit = (n) =>
  n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : undefined;

/** @returns {Map<string,string[]>} chiave -> file in cui compare */
export function collectKeys() {
  const keys = new Map();
  const add = (k, f) => {
    if (!k) return;
    keys.set(k, [...(keys.get(k) ?? []), f]);
  };
  for (const d of DIRS) {
    for (const file of walk(path.join(ROOT, d))) {
      const rel = path.relative(ROOT, file).replace(/\\/g, '/');
      const src = ts.createSourceFile(
        file,
        fs.readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      const visit = (n) => {
        if (ts.isCallExpression(n)) {
          const fn = n.expression;
          const name = ts.isIdentifier(fn)
            ? fn.text
            : ts.isPropertyAccessExpression(fn)
              ? fn.name.text
              : '';
          if (CALLS.has(name) && (name !== 'bad' || BAD_FILES.has(rel)))
            add(lit(n.arguments[0]), rel);
        }
        if (
          ts.isNewExpression(n) &&
          ts.isIdentifier(n.expression) &&
          ERR_CLASSES.has(n.expression.text)
        ) {
          if (n.expression.text === 'AppError' || lit(n.arguments?.[0]) === 'INVALID_INPUT')
            add(lit(n.arguments?.[1]), rel);
        }
        if (ts.isJsxAttribute(n) && n.name.getText() === 'i18nKey' && n.initializer) {
          const grab = (x) => {
            const l = lit(x);
            if (l !== undefined) add(l, rel);
            else ts.forEachChild(x, grab);
          };
          grab(n.initializer);
        }
        if (ts.isPropertyAssignment(n) && n.name.getText() === 'reason' && REASON_FILES.has(rel))
          add(lit(n.initializer), rel);
        if (ts.isVariableDeclaration(n) && n.name.getText() === 'DUPLICATE_REASON')
          add(lit(n.initializer), rel);
        if (
          (rel === 'core/vault/types.ts' || rel === 'core/icons.ts') &&
          ts.isPropertyAssignment(n) &&
          DATA_PROPS.has(n.name.getText())
        ) {
          add(lit(n.initializer), rel);
        }
        if (
          SPACED_FILES.has(rel) &&
          ts.isStringLiteral(n) &&
          / /.test(n.text) &&
          !ts.isImportDeclaration(n.parent)
        )
          add(n.text, rel);
        if (
          DATA_FILES.has(rel) &&
          (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
        ) {
          if (
            !ts.isImportDeclaration(n.parent) &&
            /[A-Za-zÀ-ú]{3,}/.test(n.text) &&
            /\s|[A-Z]/.test(n.text)
          )
            add(n.text, rel);
        }
        ts.forEachChild(n, visit);
      };
      visit(src);
      // Testo JSX letterale: <p>Testo</p> non tradotto.
    }
  }
  for (const k of EXTRA_KEYS) add(k, 'extra');
  return keys;
}

/** Testi JSX e stringhe che sembrano italiano ma non sono passati da t()/tr(): da controllare a mano. */
export function suspects() {
  const out = [];
  for (const d of DIRS) {
    for (const file of walk(path.join(ROOT, d))) {
      const rel = path.relative(ROOT, file).replace(/\\/g, '/');
      if (DATA_FILES.has(rel)) continue;
      const src = ts.createSourceFile(
        file,
        fs.readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      const visit = (n) => {
        const line = () => src.getLineAndCharacterOfPosition(n.getStart()).line + 1;
        if (ts.isJsxText(n) && /[A-Za-zÀ-ú]{2,}/.test(n.text) && n.text.trim())
          out.push(`${rel}:${line()} JSX «${n.text.trim().slice(0, 60)}»`);
        if (
          ts.isJsxAttribute(n) &&
          [
            'title',
            'placeholder',
            'aria-label',
            'data-tip',
            'tip',
            'label',
            'text',
            'alt',
          ].includes(n.name.getText()) &&
          n.initializer &&
          ts.isStringLiteral(n.initializer)
        )
          out.push(
            `${rel}:${line()} attr ${n.name.getText()}=«${n.initializer.text.slice(0, 60)}»`,
          );
        if (
          ts.isStringLiteral(n) ||
          ts.isNoSubstitutionTemplateLiteral(n) ||
          ts.isTemplateExpression(n)
        ) {
          const p = n.parent;
          const text = ts.isTemplateExpression(n) ? n.getText() : n.text;
          const inCall = ts.isCallExpression(p) && CALLS.has(p.expression.getText());
          if (ts.isPropertyAssignment(p) && p.name.getText() === 'reason')
            return ts.forEachChild(n, visit);
          const inErr = ts.isNewExpression(p) && ERR_CLASSES.has(p.expression.getText());
          if (
            !inCall &&
            !inErr &&
            !ts.isImportDeclaration(p) &&
            !ts.isJsxAttribute(p) &&
            /[A-Za-zÀ-ú]{3,}\s+[A-Za-zÀ-ú]{2,}/.test(text) &&
            /[a-zàèéìòù]{3,}/.test(text) &&
            !/^(\.\.?\/|[@\w-]+\/)/.test(text) &&
            !/[{};=]|=>|^\w+(\.\w+)+$/.test(text.slice(0, 40))
          )
            out.push(`${rel}:${line()} str «${text.replace(/\s+/g, ' ').slice(0, 70)}»`);
        }
        ts.forEachChild(n, visit);
      };
      visit(src);
    }
  }
  return out;
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('scripts/i18n-keys.mjs')) {
  const mode = process.argv[2];
  if (mode === 'suspects') console.log(suspects().join('\n'));
  else console.log(JSON.stringify([...collectKeys().keys()], null, 1));
}
