import { coerceFacts, evaluate } from "@invaro/opentax-core";
import { getCorpus } from "./dist/index.js";
const c = getCorpus();
const [prov, target] = process.argv.slice(2);
const B = { province:prov, maritalStatus:"single", birthYear:1985, spouseNetIncome:0, eligibleDependantNetIncome:0 };
for (const inc of [15000,30000,60000,85000,150000,300000]) {
  const r = evaluate(c, coerceFacts(c,{...B, employmentIncome: inc}), { asOf:"2025-06-15", target });
  console.log(inc, (Number(r.value.cents)/100).toFixed(2));
}
