// tut02 — Which versions does each range allow? (semver is a devDependency)
import semver from 'semver';

const versions = ['1.11.22', '1.11.23', '1.11.30', '1.12.0', '1.99.0', '2.0.0'];
const ranges = ['1.11.23', '~1.11.23', '^1.11.23', '>=1.11.23 <2', '*'];

for (const range of ranges) {
  const ok = versions.filter((v) => semver.satisfies(v, range));
  console.log(range.padEnd(14), '→', ok.join(', '));
}
console.log('\n^0.2.3 (0.x is special) →',
  ['0.2.3', '0.2.9', '0.3.0'].filter((v) => semver.satisfies(v, '^0.2.3')).join(', '));
