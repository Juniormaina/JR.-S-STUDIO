import { compileSource } from '../server/compile';
import { getTemplate, TEMPLATES } from '../server/templates';

// Compiles every template and prints a short report. Useful as a quick check before deploying.
let failed = false;
for (const info of TEMPLATES) {
  const t = getTemplate(info.id);
  if (!t) continue;
  const r = compileSource(t.source, info.contractName);
  if (r.ok && r.compiled) {
    const bytes = (r.compiled.bytecode.length - 2) / 2;
    console.log(`ok    ${info.contractName.padEnd(22)} ${bytes} bytes`);
    for (const w of [...r.warnings, ...r.lint]) console.log(`      warning${w.line ? ` (line ${w.line})` : ''}: ${w.message}`);
  } else {
    failed = true;
    console.log(`FAIL  ${info.contractName}`);
    for (const e of r.errors) console.log(`      ${e.line ? `line ${e.line}: ` : ''}${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
