"use strict";

const failures = [];
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
  }
}

function close(actual, expected) {
  if (Math.abs(actual - expected) > 1e-10) throw new Error(`Expected ${expected}, got ${actual}`);
}

function damage(options, save) {
  return SpearheadCalculator.calculate(options).results.find(result => result.save === save).damage;
}

test("Successful saves negate damage; failed saves deal it", () => {
  close(damage({ unit: "clanshields", attack: "melee", models: 5 }, 2), 5 / 9);
  close(damage({ unit: "clanshields", attack: "melee", models: 5 }, 6), 25 / 9);
  close(damage({ unit: "clanshields", attack: "melee", models: 5 }, 7), 10 / 3);
});
test("Hjulda's sixes bypass wounds and saves", () => {
  close(damage({ unit: "hjulda", attack: "melee" }, 2), 8 / 3);
  close(damage({ unit: "hjulda", attack: "melee" }, 6), 16 / 3);
  close(damage({ unit: "hjulda", attack: "melee" }, 7), 6);
});
test("Ragnisson's Cobalt Ale adds two Hjulda attacks without changing her hit bonus", () => {
  const result = SpearheadCalculator.calculate({ unit: "hjulda", attack: "melee", cobaltAle: true });
  if (result.weapons[0].attacks !== 8 || result.weapons[0].hitBonus !== 0) throw new Error("Cobalt Ale changed the wrong weapon stat");
  close(damage({ unit: "hjulda", attack: "melee", cobaltAle: true }, 7), 8);
  close(damage({ unit: "clanshields", attack: "melee", cobaltAle: true }, 7), damage({ unit: "clanshields", attack: "melee" }, 7));
});
test("Rerolling ones also rerolls into Hjulda's direct damage", () => {
  close(damage({ unit: "hjulda", attack: "melee", grudged: true }, 2), 28 / 9);
  close(damage({ unit: "hjulda", attack: "melee", grudged: true }, 7), 7);
});
test("Clanshields grudge rerolls hit rolls of one", () => {
  close(damage({ unit: "clanshields", attack: "melee", models: 5, grudged: true }, 2), 35 / 54);
});
test("Gholems use three damage and model counts", () => {
  close(damage({ unit: "gholems", attack: "melee", models: 3 }, 2), 15 / 8);
  close(damage({ unit: "gholems", attack: "melee", models: 1 }, 2), 5 / 8);
  close(damage({ unit: "gholems", attack: "melee", models: 3 }, 7), 45 / 4);
});
test("Cannon shooting uses average D3+2", () => {
  const options = { unit: "cannon", attack: "shooting" };
  const results = SpearheadCalculator.calculate(options).results;
  const expected = [5 / 6, 5 / 3, 5 / 2, 10 / 3, 25 / 6, 5];
  if (results.length !== expected.length) throw new Error("Expected six save rows");
  results.forEach((result, index) => {
    if (result.save !== index + 2) throw new Error("Results are not labeled with the requested saves");
    close(result.damage, expected[index]);
  });
});
test("Cannon melee rune improves hits without changing natural ones", () => {
  close(damage({ unit: "cannon", attack: "melee" }, 2), 1 / 8);
  close(damage({ unit: "cannon", attack: "melee", rune: true }, 2), 1 / 6);
});
test("Rune of Burning improves melee and shooting hits across Drakkblud units", () => {
  for (const [unit, attack] of [
    ["hjulda", "melee"],
    ["clanshields", "melee"],
    ["gholems", "melee"],
    ["cannon", "melee"],
    ["cannon", "shooting"]
  ]) {
    const base = SpearheadCalculator.calculate({ unit, attack });
    const runed = SpearheadCalculator.calculate({ unit, attack, rune: true });
    if (runed.weapons.some(weapon => weapon.hitBonus !== 1)) throw new Error(`Rune missing from ${unit} ${attack}`);
    if (runed.results[5].damage <= base.results[5].damage) throw new Error(`Rune did not improve ${unit} ${attack}`);
  }
  close(damage({ unit: "vampireLord", attack: "melee", rune: true }, 7), damage({ unit: "vampireLord", attack: "melee" }, 7));
});
test("Vampire Lord and Deathrattle use their profiles", () => {
  close(damage({ unit: "vampireLord", attack: "melee" }, 2), 20 / 27);
  close(damage({ unit: "vampireLord", attack: "melee" }, 7), 40 / 9);
  close(damage({ unit: "deathrattle", attack: "melee", models: 10 }, 2), 5 / 6);
  close(damage({ unit: "deathrattle", attack: "melee", models: 10 }, 7), 5);
});
test("Blood Knights combine both weapons and charge only the first", () => {
  const normal = { unit: "bloodKnights", attack: "melee", models: 5 };
  const charged = SpearheadCalculator.calculate({ ...normal, charged: true });
  if (charged.weapons.length !== 2 || charged.weapons[0].damage !== 2 || charged.weapons[1].damage !== 1) throw new Error("Charge changed the wrong weapon");
  close(damage(normal, 2), 5 / 3);
  close(damage(normal, 7), 10);
  close(charged.results[0].damage, 25 / 9);
  close(charged.results[5].damage, 50 / 3);
  close(damage({ ...normal, models: 1 }, 7), 2);
  close(damage({ unit: "vampireLord", attack: "melee", charged: true }, 7), 40 / 9);
});
test("Vargheist sixes generate an extra hit that must wound and be saved", () => {
  close(damage({ unit: "vargheists", attack: "melee", models: 3 }, 2), 4 / 3);
  close(damage({ unit: "vargheists", attack: "melee", models: 3 }, 7), 8);
  close(damage({ unit: "vargheists", attack: "melee", models: 1 }, 7), 8 / 3);
});
test("Tail averages split the probability at the 20% boundary", () => {
  const result = SpearheadCalculator.calculate({ unit: "clanshields", attack: "melee", models: 1 }).results[5];
  close(result.low, 0);
  close(result.damage, 2 / 3);
  close(result.high, 14 / 9);
  const warded = SpearheadCalculator.calculate({ unit: "clanshields", attack: "melee", models: 1, ward: 4 }).results[5];
  close(warded.low, 0);
  close(warded.damage, 1 / 3);
  close(warded.high, 41 / 36);
});
test("Ward applies independently to each point, including mortal damage", () => {
  const result = SpearheadCalculator.calculate({ unit: "hjulda", attack: "melee", ward: 6 }).results[5];
  close(result.damage, 5);
  close(result.low, 30198418103 / 15479341056);
  close(result.high, 189788940463 / 23219011584);
  close(damage({ unit: "hjulda", attack: "melee", ward: 2 }, 7), 1);
  close(damage({ unit: "bloodKnights", attack: "melee", models: 5, charged: true, ward: 5 }, 7), 100 / 9);
  close(damage({ unit: "vargheists", attack: "melee", models: 3, ward: 2 }, 7), 4 / 3);
});
test("Tail averages account for D3 damage and two-hit criticals", () => {
  const cannon = SpearheadCalculator.calculate({ unit: "cannon", attack: "shooting" }).results[5];
  close(cannon.low, 13 / 576);
  close(cannon.high, 6559 / 648);
  close(damage({ unit: "cannon", attack: "shooting", ward: 6 }, 7), 25 / 6);
  const vargheists = SpearheadCalculator.calculate({ unit: "vargheists", attack: "melee", models: 1 }).results[5];
  close(vargheists.low, 0);
  close(vargheists.high, 115132 / 19683);
});
test("Loonboss rolls D3 damage independently, including against Ward", () => {
  const result = SpearheadCalculator.calculate({ unit: "loonboss", attack: "melee" }).results[5];
  close(result.damage, 5 / 2);
  close(result.low, 0);
  close(result.high, 4457 / 768);
  close(damage({ unit: "loonboss", attack: "melee", ward: 6 }, 7), 25 / 12);
});
test("Squig Hoppers combine their two weapon profiles", () => {
  const options = { unit: "squigHoppers", attack: "melee", models: 5 };
  const result = SpearheadCalculator.calculate(options);
  if (result.weapons.length !== 2 || result.weapons[0].attacks !== 10 || result.weapons[1].attacks !== 15) throw new Error("Wrong Squig attacks");
  close(result.results[0].damage, 10 / 9);
  close(result.results[5].damage, 20 / 3);
  close(damage({ ...options, models: 1 }, 7), 4 / 3);
});
test("Rockgut shooting and melee are separate profiles", () => {
  const base = { unit: "rockgut", models: 3 };
  close(damage({ ...base, attack: "shooting" }, 2), 5 / 18);
  close(damage({ ...base, attack: "shooting" }, 7), 5 / 3);
  close(damage({ ...base, attack: "shooting", ward: 4 }, 7), 5 / 6);
  close(damage({ ...base, attack: "melee" }, 7), 15 / 2);
});
test("Stab 'Em Good improves only Moonclan Stabbas' hits", () => {
  const base = { unit: "stabbas", attack: "melee", models: 10 };
  close(damage(base, 7), 10 / 3);
  close(damage({ ...base, stab: true }, 2), 20 / 27);
  close(damage({ ...base, stab: true }, 7), 40 / 9);
  close(damage({ ...base, stab: true, ward: 2 }, 7), 20 / 27);
  close(damage({ unit: "loonboss", attack: "melee", stab: true }, 7), 5 / 2);
});
test("Ironjawz Attack bonuses stack per model only for eligible units", () => {
  const megaboss = { unit: "megaboss", attack: "melee" };
  close(damage(megaboss, 7), 20 / 3);
  close(damage({ ...megaboss, natural: true }, 7), 15 / 2);
  close(damage({ ...megaboss, ladz: true }, 7), 15 / 2);
  close(damage({ ...megaboss, natural: true, ladz: true }, 7), 25 / 3);
  const brutes = { unit: "brutes", attack: "melee", models: 5 };
  close(damage(brutes, 7), 10);
  close(damage({ ...brutes, natural: true }, 7), 40 / 3);
  close(damage({ ...brutes, natural: true, ladz: true }, 7), 50 / 3);
  close(damage({ ...brutes, models: 1, natural: true, ladz: true }, 7), 10 / 3);
  close(damage({ ...megaboss, natural: true, ladz: true, ward: 6 }, 7), 125 / 18);
  close(damage({ unit: "loonboss", attack: "melee", natural: true, ladz: true }, 7), 5 / 2);
});
test("Ragerz stack both Attack bonuses per model, while Ardboyz use Natural Disaster only", () => {
  const ragerz = { unit: "bruteRagerz", attack: "melee", models: 3 };
  close(damage(ragerz, 7), 15 / 2);
  close(damage({ ...ragerz, ladz: true }, 7), 10);
  close(damage({ ...ragerz, natural: true, ladz: true }, 7), 25 / 2);
  close(damage({ ...ragerz, models: 1, natural: true, ladz: true }, 7), 25 / 6);
  const ardboyz = { unit: "ardboyz", attack: "melee", models: 5 };
  const result = SpearheadCalculator.calculate({ ...ardboyz, natural: true, ladz: true });
  if (result.weapons[0].profile.ability !== "Anti-Charge (+1 Rend)" || result.weapons[0].profile.rend !== 1) throw new Error("Wrong Anti-Charge profile");
  close(damage(ardboyz, 7), 10 / 3);
  close(result.results[5].damage, 5);
});
test("Yndrasta and Knight-Vexillor use their profiles and Hawk improves hits", () => {
  const yndrasta = { unit: "yndrasta", attack: "shooting" };
  const shooting = SpearheadCalculator.calculate(yndrasta);
  if (shooting.weapons[0].profile.ability !== "Shoot in Combat") throw new Error("Missing shooting ability");
  close(damage(yndrasta, 7), 20 / 9);
  close(damage({ ...yndrasta, hawk: true }, 7), 25 / 9);
  close(damage({ ...yndrasta, attack: "melee" }, 7), 20 / 3);
  close(damage({ ...yndrasta, attack: "melee", hawk: true }, 7), 25 / 3);
  close(damage({ unit: "knightVexillor", attack: "melee" }, 7), 32 / 9);
  close(damage({ unit: "hjulda", attack: "melee", hawk: true, lightning: true }, 7), 6);
});
test("Stormstrike Chariot combines both melee weapons and Hawk affects both modes", () => {
  const chariot = { unit: "stormstrikeChariot", attack: "melee" };
  const result = SpearheadCalculator.calculate({ ...chariot, hawk: true });
  if (result.weapons.length !== 2 || result.weapons[0].attacks !== 3 || result.weapons[1].attacks !== 6) throw new Error("Wrong Chariot weapons");
  close(damage(chariot, 7), 10 / 3);
  close(result.results[5].damage, 13 / 3);
  close(damage({ ...chariot, attack: "shooting" }, 7), 8 / 9);
  close(damage({ ...chariot, attack: "shooting", hawk: true }, 7), 10 / 9);
});
test("Annihilators and Vanquishers scale with models; Lightning Strikes adds damage", () => {
  close(damage({ unit: "annihilators", attack: "melee", models: 3 }, 7), 8);
  close(damage({ unit: "annihilators", attack: "melee", models: 1, lightning: true }, 7), 8 / 3);
  const vanquishers = { unit: "vanquishers", attack: "melee", models: 5 };
  close(damage(vanquishers, 7), 40 / 9);
  close(damage({ ...vanquishers, lightning: true }, 7), 80 / 9);
  close(damage({ ...vanquishers, hawk: true, lightning: true }, 7), 100 / 9);
  close(damage({ ...vanquishers, models: 1, hawk: true, lightning: true }, 7), 20 / 9);
  close(damage({ ...vanquishers, hawk: true, lightning: true, ward: 2 }, 7), 50 / 27);
});
test("Lord-Vigilant's Talon applies mortal criticals only to the first weapon", () => {
  const lord = { unit: "lordVigilant", attack: "melee" };
  close(damage(lord, 2), 29 / 27);
  close(damage({ ...lord, talon: true }, 2), 23 / 9);
  const result = SpearheadCalculator.calculate({ ...lord, plan: true, talon: true });
  if (!result.weapons[0].directSix || result.weapons[1].directSix) throw new Error("Talon changed the wrong weapon");
  close(result.results[0].damage, 77 / 27);
  close(result.results[5].damage, 79 / 9);
  close(damage({ ...lord, plan: true, talon: true, ward: 6 }, 7), 395 / 54);
  close(damage({ unit: "knightVexillor", attack: "melee", plan: true, talon: true }, 7), 32 / 9);
});
test("Lord-Veritant and Prosecutors use their separate profiles and D3 damage", () => {
  const veritant = SpearheadCalculator.calculate({ unit: "lordVeritant", attack: "melee" });
  if (veritant.weapons.length !== 2 || veritant.weapons[1].profile.ability !== "Anti-Wizard (+1 Rend) and Anti-Priest (+1 Rend)") throw new Error("Wrong Lord-Veritant weapons");
  close(veritant.results[5].damage, 4);
  close(damage({ unit: "lordVeritant", attack: "melee", ward: 2 }, 7), 2 / 3);
  const prosecutors = { unit: "prosecutors", models: 3, attack: "shooting" };
  close(damage(prosecutors, 7), 8 / 3);
  close(damage({ ...prosecutors, plan: true }, 7), 10 / 3);
  close(damage({ ...prosecutors, models: 1, plan: true }, 7), 10 / 9);
  close(damage({ ...prosecutors, attack: "melee", plan: true }, 7), 5);
});
test("Liberators retain the second weapon when other models are lost", () => {
  const liberators = { unit: "liberators", attack: "melee", models: 5 };
  const full = SpearheadCalculator.calculate(liberators);
  if (full.weapons[0].attacks !== 8 || full.weapons[1].attacks !== 2) throw new Error("Wrong full-unit attacks");
  close(full.results[0].damage, 8 / 3);
  close(full.results[5].damage, 6);
  close(damage({ ...liberators, models: 3 }, 7), 4);
  close(damage({ ...liberators, plan: true }, 7), 22 / 3);
  const last = SpearheadCalculator.calculate({ ...liberators, models: 1 });
  if (last.weapons[0].attacks !== 0 || last.weapons[1].attacks !== 2) throw new Error("Wrong last-model attacks");
  close(last.results[0].damage, 8 / 9);
  close(last.results[5].damage, 2);
  close(last.results[5].low, 0);
  close(last.results[5].high, 4);
  close(damage({ ...liberators, models: 1, ward: 2 }, 7), 1 / 3);
});
test("Invalid attack types and model counts are rejected", () => {
  for (const options of [
    { unit: "hjulda", attack: "shooting" },
    { unit: "clanshields", attack: "melee", models: 0 },
    { unit: "gholems", attack: "melee", models: 4 },
    { unit: "cannon", attack: "melee", models: 1.5 },
    { unit: "deathrattle", attack: "melee", models: 11 },
    { unit: "bloodKnights", attack: "shooting", models: 5 },
    { unit: "stabbas", attack: "melee", models: 11 },
    { unit: "rockgut", attack: "shooting", models: 0 },
    { unit: "brutes", attack: "melee", models: 6 },
    { unit: "ardboyz", attack: "melee", models: 0 },
    { unit: "annihilators", attack: "melee", models: 4 },
    { unit: "vanquishers", attack: "melee", models: 6 },
    { unit: "liberators", attack: "melee", models: 0 },
    { unit: "prosecutors", attack: "shooting", models: 4 },
    { unit: "hjulda", attack: "melee", ward: 1 },
    { unit: "hjulda", attack: "melee", ward: 7 },
    { unit: "hjulda", attack: "melee", ward: 3.5 }
  ]) {
    let rejected = false;
    try { SpearheadCalculator.calculate(options); } catch (error) { rejected = true; }
    if (!rejected) throw new Error(`Accepted ${JSON.stringify(options)}`);
  }
});

const output = document.getElementById("output");
output.textContent = failures.length ? `${passed} passed; ${failures.length} failed\n${failures.join("\n")}` : `PASS: ${passed} tests`;
document.title = failures.length ? "FAIL: Calculator tests" : "PASS: Calculator tests";
