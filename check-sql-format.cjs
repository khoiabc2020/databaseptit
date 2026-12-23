const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const formatter = require('./vendor/sql-formatter-15.10.1.min.js');
const context = { window: { sqlFormatter: formatter } };
vm.runInNewContext(fs.readFileSync('ptit-view.js', 'utf8').split('window.cleanPTIT')[0], context);
const format = context.formatStudySql;
const all = require('./data/sql_challenges.json');
const demo = all.find(problem => problem.id === 9304);
assert.match(format(demo.solutionSql, 'sqlite'),
 /COALESCE\(SUM\(CASE WHEN p.Status = 'PAID' THEN p.Amount ELSE 0 END\), 0\) AS PaidTotal/);
assert.equal(format("SELECT COALESCE('FROM  WHERE', 'a  b');", 'sqlite'),
 "SELECT COALESCE('FROM  WHERE', 'a  b');");
const comment = "SELECT COALESCE(\n  NULL, -- fallback\n  'a b'\n);";
assert.match(format(comment, 'sqlite'), /-- fallback\n/);
let verified = 0;
const skipped = [];
function rows(db, sql) {
 const plan = db.prepare(sql);
 plan.setReturnArrays(true);
 return plan.all();
}
for (const p of all) {
 const db = new DatabaseSync(':memory:');
 try {
  let original;
  try {
   db.exec(p.inputSchemaSql);
   db.exec(p.seedDataSql);
   original = rows(db, p.solutionSql);
  } catch (error) {
   skipped.push(p.id);
   continue;
  }
  assert.deepEqual(rows(db, format(p.solutionSql, 'sqlite')), original, String(p.id));
  verified++;
 } finally {
  db.close();
 }
}
console.log('SQLite answers compared:', verified, '| Unsupported original answers:', skipped.join(', ') || 'none');
console.log(format(demo.solutionSql, 'sqlite'));
const github = require('./data/ptit_github_sql.json');
const normalize = sql => formatter.format(sql, {language:'mysql', keywordCase:'upper', functionCase:'upper', tabWidth:2});
let compared = 0;
for (const item of github) {
 if (!item.sql) continue;
 let original;
 try { original = normalize(item.sql); } catch { continue; }
 assert.equal(normalize(format(item.sql)), original, String(item.id));
 compared++;
}
console.log('MySQL keys re-parsed:', compared, '/', github.length);
