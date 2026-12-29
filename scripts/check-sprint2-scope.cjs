const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = path.resolve(__dirname, "../mobile-app/app");
const screens = fs.readdirSync(app, { recursive: true })
  .map(f => f.replaceAll("\\", "/")).filter(f => /\.[jt]sx?$/.test(f));
const read = f => fs.readFileSync(path.join(app, f), "utf8");
const tabs = "(player)/(tabs)/";
for (const f of screens) {
  assert.match(f, /^(?:index|_layout|notifications|\+not-found|auth\/(?:login|register(?:-step[234])?|change-password|forgot-password|reset-password|verification-required)|\(player\)\/(?:_layout|inbox|profile\/(?:edit|game-details|\[uid\])|\(tabs\)\/(?:index|_layout|discover|matchrooms|profile))|matchrooms\/(?:_layout|my|\[id\]|create\/index|book\/(?:\[id\]|pay\/\[intentId\]|status\/\[intentId\])))\.tsx$/, f);
}
for (const f of ["auth/login.tsx", tabs+"profile.tsx", "(player)/inbox.tsx", "matchrooms/create/index.tsx", "matchrooms/[id].tsx", "matchrooms/my.tsx"]) assert(screens.includes(f), f);
const discover = read(tabs+"discover.tsx");
for(const id of ["ALLOWED_SEGMENTS","SEGMENT_ITEMS"]) {
  const block = discover.split("const "+id)[1].split("= [")[1].split("];")[0];
  assert.deepEqual([...block.matchAll(/(?:^\s*|key: )"([a-z]+)"/gm)].map(m=>m[1]), ["matchrooms","players"]);
}
assert.match(discover,/ALLOWED_SEGMENTS.includes/);
assert.doesNotMatch(discover,/Discover(?:Team|Zone)List|setActiveSegment\("teams"\)/);
const home = read(tabs+"index.tsx");
for(const label of ["Create","Find Match","Find Players","My Rooms"]) assert(home.includes('label="'+label+'"'));
assert.doesNotMatch(home,/getPlayerHomeSummary|Dashboard(?:Team|Venue)Card|\/(?:friends|wallet|teams|zones|schedule|chatrooms)/);
assert.doesNotMatch(read(tabs+"profile.tsx"), /Create a Team|My Teams|\/teams\//);
assert.match(read("(player)/inbox.tsx"),/handleMatchJoinResponse/);
assert.doesNotMatch(read("_layout.tsx"), /MatchResultGate|submitParticipantVote|submitCaptainReport/);
assert.doesNotMatch(read("../src/navigation/routes.ts"), /\/teams|\/wallet|\/venues|challenge-create/);
console.log("Sprint 2 scope passed for "+screens.length+" Expo route files, Discover, Home, Profile and Inbox");
