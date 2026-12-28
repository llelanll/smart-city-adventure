const assert = require("node:assert/strict");
const {mission} = require("./math");
const printed = [
  [3,9,18,2,7,6], [5,10,35,4,25,20], [4,20,24,3,14,12],
  [6,6,24,7,36,42], [8,24,56,1,9,8], [9,18,54,7,61,63]
];
for (let stage=0; stage<6; stage++) {
  for (let variant=0; variant<=60; variant++) {
    const {factor,inputs,outputs,blanks,fault,readings,answers,choices}=mission(stage,variant);
    assert.equal(new Set([...blanks,fault]).size,3);
    assert.equal(new Set(inputs).size,6);
    assert.deepEqual(outputs,inputs.map(x=>x*factor));
    assert.deepEqual(readings.map((v,i)=>v!==outputs[i]?i:null).filter(i=>i!==null),[fault]);
    assert.deepEqual(choices.filter(k=>inputs.filter((x,i)=>!blanks.includes(i)&&x*k===readings[i]).length===3),[factor]);
    assert.deepEqual(answers,[factor,...blanks.map(i=>outputs[i]),fault,outputs[fault]]);
    if (!variant) assert.deepEqual([...answers.slice(0,3),inputs[fault],readings[fault],outputs[fault]],printed[stage]);
  }
}
console.log("366 mission checks passed");
