import path from "node:path";
import fs from "node:fs";
import { loadFixers } from "./runtime/lib/fix/load.js";
import { buildPlan, applyPlan, purchaseClaims } from "./runtime/lib/fix/engine.js";
import { grantAuthorizer } from "./runtime/lib/fix/release.js";
import { repairReceipt } from "./runtime/lib/fix/evidence.js";
import { loadSession } from "./runtime/lib/account-store.js";
import { callApi } from "./runtime/lib/account-api.js";

const refuse = code => { throw Object.assign(new Error(), { safeCode: code }); };
const [action, root, id, numbers, ...extra] = process.argv.slice(2);
async function run() {
  if (extra.length || !root || !path.isAbsolute(root) || !["preview","apply"].includes(action)) refuse("invalid_request");
  if (action === "preview" ? id !== undefined : !/^[a-f0-9]{32}$/.test(id ?? "") || !/^[1-9]\d{0,5}(,[1-9]\d{0,5}){0,1999}$/.test(numbers ?? "")) refuse("invalid_request");
  if (!fs.existsSync(path.join(root, ".git")) || fs.lstatSync(path.join(root, ".git")).isSymbolicLink()) refuse("choose_git_root");
  const fixers = await loadFixers();
  const plan = buildPlan(root, { fixers, offer: action === "preview" });
  if (!plan.id || plan.status !== "completed") refuse("incomplete_preview");
  if (action === "preview") {
    return { id: plan.id, status: plan.status, counts: plan.counts, changes: plan.items.map(({n,tier,title,file,line,diff})=>({n,tier,title,file,line,diff})), blocked: plan.blocked?.length ?? 0, other: plan.unfixed.length };
  }
  if (plan.id !== id) refuse("preview_changed");
  const selected = numbers.split(",").map(Number);
  if (new Set(selected).size !== selected.length ||
      !selected.every(n => plan.items.some(i => i.n === n && ["safe","review"].includes(i.tier))) ||
      plan.items.some(i => i.tier === "safe" && !selected.includes(i.n))) refuse("review_selection");
  const include = plan.items.filter(i => i.tier === "review" && selected.includes(i.n)).map(i=>i.n);
  const session = loadSession();
  if (!session) refuse("sign_in_required");
  const {claims, recovered} = purchaseClaims(root, {fixers, include});
  if (recovered || claims[0] !== plan.digest) refuse("preview_changed");
  // Match the CLI limit and include its last saved purchase. No grant leaves this process.
  for (const claimDigest of new Set([...claims.slice(0,9), ...claims.slice(-1)])) {
    let grant;
    try { ({grant} = await callApi("grant", {claimDigest}, session.token)); }
    catch (e) {
      if (e.status === 404) continue;
      refuse(e.status === 401 ? "sign_in_required" : "entitlement_unconfirmed");
    }
    if (typeof grant !== "string") refuse("entitlement_unconfirmed");
    const check = grantAuthorizer(grant);
    const result = applyPlan(root, {fixers, include, authorize(current, covers) {
      if (current.id !== id || current.digest !== plan.digest) refuse("preview_changed");
      return check(current, digest => digest === claimDigest && covers(digest));
    }});
    const receipt = repairReceipt(result);
    process.exitCode = result.rolledBack ? 2 : result.remaining.some(f => f.severity === "critical") ? 1 : 0;
    return receipt;
  }
  refuse("no_matching_purchase");
}
try { console.log(JSON.stringify(await run())); }
catch (e) {
  // Never print raw API replies, account data, exception details or payment material.
  console.log(JSON.stringify({status:"stopped", reason:e.safeCode || "repair_unconfirmed_check_local_state"}));
  process.exitCode = 2;
}
