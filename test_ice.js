// No dependencies. Exercise the same lattice routine as the interactive figure.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const model = vm.runInNewContext(fs.readFileSync(__dirname + '/emergent-laws/ice.js','utf8')+'\nsquareIce;');
for (let step = 0; step <= 5; step++) {
  const {sites,edges,total,inward,outward} = model(step);
  assert.equal(edges.filter(e => e.flipped).length,step);
  assert.equal(inward+outward,16);
  assert.equal(total,(inward-outward)/2);
  assert.equal(total,step>3 ? -1 : 0);
  assert.equal(sites.reduce((sum,s)=>sum+s.charge,0),0);
  for (const {x,y,charge} of sites) {
    const expected = !step || y!==2 ? 0 : x===3 ? -1 : x===3+step ? 1 : 0;
    assert.equal(charge,expected,'Step '+step+' at '+x+','+y);
  }
}
console.log('All six square ice states passed.');
