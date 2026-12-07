"use strict";

const spearheadInput = document.getElementById("spearhead");
const unitInput = document.getElementById("unit");
const shootingInput = document.querySelector('input[name="attack"][value="shooting"]');
const meleeInput = document.querySelector('input[name="attack"][value="melee"]');
const spearheads = {
  clanguard: { alliance: "order", units: ["hjulda", "clanshields", "gholems", "cannon"] },
  yndrasta: { alliance: "order", units: ["yndrasta", "knightVexillor", "stormstrikeChariot", "annihilators", "vanquishers"] },
  vigilant: { alliance: "order", units: ["lordVigilant", "lordVeritant", "prosecutors", "liberators"] },
  bloodcrave: { alliance: "death", units: ["vampireLord", "bloodKnights", "vargheists", "deathrattle"] },
  madmob: { alliance: "destruction", units: ["loonboss", "squigHoppers", "rockgut", "stabbas"] },
  ironjawz: { alliance: "destruction", units: ["megaboss", "brutes", "bruteRagerz", "ardboyz"] }
};
const modelCounts = Object.fromEntries(Object.entries(SpearheadCalculator.profiles)
  .filter(([, profile]) => profile.maxModels)
  .map(([unit, profile]) => [unit, profile.maxModels]));
const unitGrudges = { hjulda: false, clanshields: false };
const wardEnabled = document.getElementById("ward-enabled");
let wardValue = 6;
const conditions = {
  grudged: document.getElementById("grudged"),
  rune: document.getElementById("rune"),
  cobaltAle: document.getElementById("cobalt-ale"),
  charged: document.getElementById("charged"),
  stab: document.getElementById("stab"),
  natural: document.getElementById("natural"),
  ladz: document.getElementById("ladz"),
  hawk: document.getElementById("hawk"),
  lightning: document.getElementById("lightning"),
  plan: document.getElementById("plan"),
  talon: document.getElementById("talon")
};

function render() {
  const unit = unitInput.value;
  const unitProfile = SpearheadCalculator.profiles[unit];
  const hasShooting = Object.hasOwn(unitProfile, "shooting");
  shootingInput.disabled = !hasShooting;
  if (!hasShooting && shootingInput.checked) meleeInput.checked = true;
  const attack = shootingInput.checked ? "shooting" : "melee";
  const isMelee = attack === "melee";
  const hasModels = Boolean(unitProfile.maxModels);
  const models = hasModels ? modelCounts[unit] : 1;
  if (Object.hasOwn(unitGrudges, unit)) conditions.grudged.checked = unitGrudges[unit];
  const state = { unit, attack, models, ward: wardEnabled.checked ? wardValue : null };
  for (const [name, input] of Object.entries(conditions)) state[name] = input.checked;
  const calculation = SpearheadCalculator.calculate(state);
  document.getElementById("ward-value").textContent = wardValue;
  document.getElementById("decrease-ward").disabled = wardValue <= 2;
  document.getElementById("increase-ward").disabled = wardValue >= 6;

  document.getElementById("attack-field").hidden = !hasShooting;
  document.getElementById("models-control").hidden = !hasModels;
  if (hasModels) {
    document.getElementById("model-count").textContent = models;
    document.getElementById("decrease-models").disabled = models <= 1;
    document.getElementById("increase-models").disabled = models >= unitProfile.maxModels;
  }
  document.getElementById("unit-conditions").hidden = !unitProfile.drakkblud && !unitProfile.hawk && !unitProfile.plan && (!isMelee || (unit !== "hjulda" && unit !== "clanshields" && unit !== "bloodKnights" && unit !== "stabbas" && !unitProfile.naturalDisaster));
  document.getElementById("grudged-row").hidden = !isMelee || (unit !== "hjulda" && unit !== "clanshields");
  document.getElementById("rune-row").hidden = !unitProfile.drakkblud;
  document.getElementById("cobalt-ale-row").hidden = unit !== "hjulda";
  document.getElementById("charged-row").hidden = !isMelee || unit !== "bloodKnights";
  document.getElementById("stab-row").hidden = !isMelee || unit !== "stabbas";
  document.getElementById("natural-row").hidden = !isMelee || !unitProfile.naturalDisaster;
  document.getElementById("ladz-row").hidden = !isMelee || !unitProfile.getStuckIn;
  document.getElementById("hawk-row").hidden = !unitProfile.hawk;
  document.getElementById("lightning-row").hidden = !isMelee || !unitProfile.lightning;
  document.getElementById("plan-row").hidden = !unitProfile.plan;
  document.getElementById("talon-row").hidden = !isMelee || !unitProfile.talon;

  const { weapons, results } = calculation;
  const weaponRows = document.getElementById("weapon-rows");
  weaponRows.replaceChildren();
  for (const weapon of weapons) {
    const { profile } = weapon;
    const ability = weapon.directSix ? "Crit (Mortal)" : profile.extraHitSix ? "Crit (2 Hits)" : profile.chargeDamage ? "Charge (+1 Damage)" : profile.ability || "-";
    const values = [
      weapon.attacks,
      `${profile.hit}+${weapon.hitBonus ? " (+1)" : ""}`,
      `${profile.wound}+`,
      profile.rend === 0 ? "-" : profile.rend,
      profile.damageLabel || weapon.damage,
      ability
    ];
    const row = document.createElement("tr");
    values.forEach((value, index) => {
      const cell = document.createElement("td");
      if (weaponRows.children.length === 0) cell.id = `weapon-${["attacks", "hit", "wound", "rend", "damage", "ability"][index]}`;
      cell.textContent = value;
      row.append(cell);
    });
    weaponRows.append(row);
  }

  const list = document.getElementById("results-list");
  list.replaceChildren();
  for (const result of results) {
    const row = document.createElement("div");
    row.className = "result-row outcome-grid";
    row.setAttribute("role", "row");
    const save = document.createElement("div");
    save.className = "save-label";
    save.setAttribute("role", "cell");
    const saveValue = document.createElement("strong");
    saveValue.textContent = `${result.save}+`;
    save.append(saveValue);
    row.append(save);
    for (const [kind, label, amount] of [
      ["low", "Lowest 20% average damage", result.low],
      ["average", "Average damage", result.damage],
      ["high", "Highest 20% average damage", result.high]
    ]) {
      const value = document.createElement("strong");
      value.className = `damage-value damage-${kind}`;
      value.setAttribute("role", "cell");
      value.textContent = amount.toFixed(2);
      value.setAttribute("aria-label", `${label}: ${value.textContent}`);
      value.title = label;
      row.append(value);
    }
    list.append(row);
  }
}

spearheadInput.addEventListener("change", () => {
  const spearhead = spearheads[spearheadInput.value];
  document.documentElement.dataset.alliance = spearhead.alliance;
  unitInput.replaceChildren(...spearhead.units.map(unit => {
    const option = document.createElement("option");
    option.value = unit;
    option.textContent = SpearheadCalculator.profiles[unit].name;
    return option;
  }));
  render();
});
unitInput.addEventListener("change", render);
wardEnabled.addEventListener("change", render);
document.getElementById("decrease-ward").addEventListener("click", () => {
  wardValue = Math.max(2, wardValue - 1);
  render();
});
document.getElementById("increase-ward").addEventListener("click", () => {
  wardValue = Math.min(6, wardValue + 1);
  render();
});
document.querySelectorAll('input[name="attack"]').forEach(input => input.addEventListener("change", render));
Object.entries(conditions).forEach(([name, input]) => {
  input.addEventListener("change", () => {
    if (name === "grudged") unitGrudges[unitInput.value] = input.checked;
    render();
  });
});
document.getElementById("decrease-models").addEventListener("click", () => {
  const unit = unitInput.value;
  modelCounts[unit] = Math.max(1, modelCounts[unit] - 1);
  render();
});
document.getElementById("increase-models").addEventListener("click", () => {
  const unit = unitInput.value;
  modelCounts[unit] = Math.min(SpearheadCalculator.profiles[unit].maxModels, modelCounts[unit] + 1);
  render();
});

render();
