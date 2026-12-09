const assert = require('node:assert/strict');
const { eligible } = require('../src/dual-penugasan.cjs');
assert.equal(eligible({}, 'piket', true), true);
assert.equal(eligible({}, 'piket', false), false);
assert.equal(eligible({piket:false}, 'piket', true), false);
assert.equal(eligible({piket:true}, 'piket', false), true);
assert.equal(eligible({piket:false}, 'rapat', true), true);
assert.throws(()=>eligible({}, 'unknown', true));
console.log('Eligibility specification passed');
