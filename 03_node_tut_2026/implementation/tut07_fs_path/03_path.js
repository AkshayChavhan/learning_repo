// node:path — build and take apart paths WITHOUT string concatenation.
import path from 'node:path';

const file = '/home/asha/projects/app/src/utils/math.test.js';
console.log('dirname   →', path.dirname(file));
console.log('basename  →', path.basename(file), '|', path.basename(file, '.js'));
console.log('extname   →', path.extname(file));
console.log('parse     →', path.parse(file));

console.log('join      →', path.join('/app', 'src', '..', 'public', 'logo.png'));   // joins + normalizes
console.log('resolve   →', path.resolve('/app', 'src', './index.js'));             // ALWAYS absolute
console.log('resolve() →', path.resolve('data.json').replace(/.*\/node\//, '…/node/'), '(relative → from process.cwd())');
console.log('normalize →', path.normalize('/app//src/./utils/../index.js'));
console.log('relative  →', path.relative('/app/src/utils', '/app/public/logo.png'));
console.log('isAbsolute→', path.isAbsolute('/app'), path.isAbsolute('app/src'));
console.log('sep       →', JSON.stringify(path.sep), '| win32 join →', path.win32.join('C:\\app', 'src', 'index.js'));

// ⚠️ string concat bugs
console.log('concat bug →', '/app/' + '/src', ' vs join →', path.join('/app/', '/src'));
