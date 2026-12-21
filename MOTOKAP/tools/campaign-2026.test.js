const {config,isActiveAt,priceAt,remainingAt,fmt}=require('../public/campaign-2026.js');
const assert=require('node:assert/strict');
const start=Date.parse(config.startsAt),end=Date.parse(config.endsAtExclusive);
assert.equal(end,Date.parse('2026-12-31T21:00:00Z'));
assert.equal(isActiveAt(start-1,false),false);
assert.equal(isActiveAt(start,false),false); // production locked until user approval
assert.equal(isActiveAt(start,true),true);
assert.equal(isActiveAt(end-1,true),true);
assert.equal(isActiveAt(end,true),false);
assert.equal(isActiveAt(end+1,true),false);
assert.deepEqual(remainingAt(end),{days:0,hours:0,minutes:0,seconds:0});
assert.deepEqual(remainingAt(end-90061000),{days:1,hours:1,minutes:1,seconds:1});
for(const [slug,regular] of Object.entries(config.references)){
 assert.equal(priceAt(slug,regular,start,true),regular-1000);
 assert.equal(priceAt(slug,regular,end,true),regular);
 assert.equal(priceAt(slug,regular,start,false),regular);
 assert.equal(priceAt(slug,regular+1,start,true),regular+1);
 assert.equal(fmt(regular-1000),new Intl.NumberFormat('tr-TR').format(regular-1000)+' TL');
}
console.log('34 checks: deadline, production lock, 5 model prices, mismatch, countdown, expiry');
