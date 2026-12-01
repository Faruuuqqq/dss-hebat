import test from 'node:test';
import assert from 'node:assert/strict';
import {deriveWorkflow, acknowledge, revisionTokens, STEPS} from './workflow-status.ts';
function fixture(mode='draft') {
  const contextId='scenario-a:ilustratif';
  const revisions={data:'d1',urgency:'u1',weights:'w1',allocation:'a1'};
  const tokens=revisionTokens(contextId,revisions);
  return {contextId,mode,hydrated:true,revisions,readiness:{data:true,weights:true,ranking:true,plan:true},computed:{ranking:tokens.ranking,plan:tokens.plan},reviews:{}};
}
function reviewed() { const f=fixture(); for (const step of STEPS) f.reviews=acknowledge(f,step); return f; }
function recalculate(f) {const t=revisionTokens(f.contextId,f.revisions);f.computed={ranking:t.ranking,plan:t.plan};}
test('reference valid: no mandatory wizard',()=>{const v=deriveWorkflow(fixture('reference'));assert.equal(v.next,null);assert.ok(STEPS.every(s=>v.status[s]==='complete'));});
test('new valid draft: asks review data first',()=>assert.equal(deriveWorkflow(fixture()).next,'data'));
test('empty dataset prevents all downstream review',()=>{const f=fixture();f.readiness.data=false;assert.ok(STEPS.every(s=>deriveWorkflow(f).status[s]==='blocked'));assert.deepEqual(acknowledge(f,'ranking'),{});});
test('inconsistent weights: cannot finalize ranking/plan',()=>{const f=fixture();f.readiness.weights=false;const v=deriveWorkflow(f);assert.equal(v.status.weights,'blocked');assert.equal(v.status.ranking,'blocked');assert.equal(v.status.plan,'blocked');});
test('explicitly reviewed draft is complete',()=>assert.equal(deriveWorkflow(reviewed()).next,null));
test('urgency edit preserves weight review, stale ranking blocked',()=>{const f=reviewed();f.revisions.data='d2';f.revisions.urgency='u2';let v=deriveWorkflow(f);assert.equal(v.status.weights,'complete');assert.equal(v.status.ranking,'blocked');recalculate(f);v=deriveWorkflow(f);assert.equal(v.status.ranking,'needs-review');assert.equal(v.status.plan,'needs-review');});
test('C9/RAB change does not invalidate ranking',()=>{const f=reviewed();f.revisions.data='d2';f.revisions.allocation='a2';recalculate(f);const v=deriveWorkflow(f);assert.equal(v.status.data,'needs-review');assert.equal(v.status.weights,'complete');assert.equal(v.status.ranking,'complete');assert.equal(v.status.plan,'needs-review');});
test('budget change affects only plan',()=>{const f=reviewed();f.revisions.allocation='a2';recalculate(f);const v=deriveWorkflow(f);assert.deepEqual(v.status,{data:'complete',weights:'complete',ranking:'complete',plan:'needs-review'});});
test('weight edit preserves data review, invalidates results',()=>{const f=reviewed();f.revisions.weights='w2';recalculate(f);assert.deepEqual(deriveWorkflow(f).status,{data:'complete',weights:'needs-review',ranking:'needs-review',plan:'needs-review'});});
test('scenario switch cannot inherit acknowledgements',()=>{const f=reviewed();f.contextId='scenario-b:ilustratif';recalculate(f);assert.ok(STEPS.every(s=>deriveWorkflow(f).status[s]==='needs-review'));});
test('hydration prevents showing completion',()=>{const f=fixture('reference');f.hydrated=false;const v=deriveWorkflow(f);assert.ok(STEPS.every(s=>v.status[s]==='loading'));assert.equal(v.next,null);});
test('reference acknowledgement does not mutate review',()=>assert.deepEqual(acknowledge(fixture('reference'),'data'),{}));
