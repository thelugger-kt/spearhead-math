"use strict";

const SpearheadCalculator = (() => {
  const profiles = {
    hjulda: { name: "Hjulda Drakkblud", drakkblud: true, melee: { attacks: 6, hit: 3, wound: 3, rend: 2, damage: 2, directSix: true } },
    clanshields: { name: "Clanshields", drakkblud: true, maxModels: 5, melee: { attacks: 2, hit: 3, wound: 4, rend: 0, damage: 1, ability: "Anti-Infantry (+1 Rend)" } },
    gholems: { name: "Gholems of Gazul", drakkblud: true, maxModels: 3, melee: { attacks: 3, hit: 4, wound: 2, rend: 2, damage: 3 } },
    cannon: {
      name: "Oathkeeper Cannon",
      drakkblud: true,
      melee: { attacks: 3, hit: 4, wound: 4, rend: 0, damage: 1 },
      shooting: { attacks: 3, hit: 4, wound: 2, rend: 2, damage: 4, damageLabel: "D3+2", damageRolls: [3, 4, 5] }
    },
    vampireLord: { name: "Vampire Lord", melee: { attacks: 5, hit: 3, wound: 3, rend: 1, damage: 2 } },
    bloodKnights: { name: "Blood Knights", maxModels: 5, melee: [
      { attacks: 3, hit: 3, wound: 3, rend: 1, damage: 1, chargeDamage: 1 },
      { attacks: 3, hit: 5, wound: 3, rend: 0, damage: 1 }
    ] },
    vargheists: { name: "Vargheists", maxModels: 3, melee: { attacks: 3, hit: 4, wound: 3, rend: 1, damage: 2, extraHitSix: true } },
    deathrattle: { name: "Deathrattle Skeletons", maxModels: 10, melee: { attacks: 2, hit: 4, wound: 4, rend: 0, damage: 1 } },
    loonboss: { name: "Loonboss", melee: { attacks: 5, hit: 4, wound: 4, rend: 1, damage: 2, damageLabel: "D3", damageRolls: [1, 2, 3] } },
    squigHoppers: { name: "Squig Hoppers", maxModels: 5, melee: [
      { attacks: 2, hit: 4, wound: 5, rend: 0, damage: 1 },
      { attacks: 3, hit: 4, wound: 3, rend: 1, damage: 1 }
    ] },
    rockgut: {
      name: "Rockgut Troggoths", maxModels: 3,
      melee: { attacks: 2, hit: 4, wound: 2, rend: 2, damage: 3 },
      shooting: { attacks: 1, hit: 5, wound: 2, rend: 2, damage: 2, damageLabel: "D3", damageRolls: [1, 2, 3] }
    },
    stabbas: { name: "Moonclan Stabbas", maxModels: 10, melee: { attacks: 2, hit: 4, wound: 5, rend: 0, damage: 1 } },
    megaboss: { name: "Megaboss", naturalDisaster: true, getStuckIn: true, melee: { attacks: 8, hit: 4, wound: 2, rend: 1, damage: 2 } },
    brutes: { name: "Brutes", maxModels: 5, naturalDisaster: true, getStuckIn: true, melee: { attacks: 3, hit: 4, wound: 3, rend: 1, damage: 2 } },
    bruteRagerz: { name: "Brute Ragerz", maxModels: 3, naturalDisaster: true, getStuckIn: true, melee: { attacks: 3, hit: 4, wound: 2, rend: 1, damage: 2 } },
    ardboyz: { name: "Ardboyz", maxModels: 5, naturalDisaster: true, melee: { attacks: 2, hit: 4, wound: 3, rend: 1, damage: 1, ability: "Anti-Charge (+1 Rend)" } },
    yndrasta: {
      name: "Yndrasta", hawk: true,
      shooting: { attacks: 1, hit: 3, wound: 2, rend: 2, damage: 4, ability: "Shoot in Combat" },
      melee: { attacks: 5, hit: 3, wound: 3, rend: 2, damage: 3 }
    },
    knightVexillor: { name: "Knight-Vexillor", hawk: true, melee: { attacks: 4, hit: 3, wound: 3, rend: 1, damage: 2 } },
    stormstrikeChariot: {
      name: "Stormstrike Chariot", hawk: true,
      shooting: { attacks: 2, hit: 3, wound: 3, rend: 1, damage: 1 },
      melee: [
        { attacks: 3, hit: 3, wound: 3, rend: 1, damage: 1 },
        { attacks: 6, hit: 4, wound: 3, rend: 1, damage: 1 }
      ]
    },
    annihilators: { name: "Annihilators", maxModels: 3, hawk: true, melee: { attacks: 3, hit: 3, wound: 3, rend: 1, damage: 2 } },
    vanquishers: { name: "Vanquishers", maxModels: 5, hawk: true, lightning: true, melee: { attacks: 2, hit: 3, wound: 3, rend: 1, damage: 1 } },
    lordVigilant: { name: "Lord-Vigilant", plan: true, talon: true, melee: [
      { attacks: 5, hit: 3, wound: 3, rend: 2, damage: 2, talon: true },
      { attacks: 3, hit: 4, wound: 3, rend: 1, damage: 2 }
    ] },
    lordVeritant: { name: "Lord-Veritant", plan: true, melee: [
      { attacks: 1, hit: 3, wound: 3, rend: 1, damage: 3 },
      { attacks: 3, hit: 3, wound: 3, rend: 1, damage: 2, damageLabel: "D3", damageRolls: [1, 2, 3], ability: "Anti-Wizard (+1 Rend) and Anti-Priest (+1 Rend)" }
    ] },
    prosecutors: {
      name: "Prosecutors", maxModels: 3, plan: true,
      shooting: { attacks: 1, hit: 3, wound: 3, rend: 1, damage: 2, damageLabel: "D3", damageRolls: [1, 2, 3] },
      melee: { attacks: 3, hit: 3, wound: 3, rend: 1, damage: 1 }
    },
    liberators: { name: "Liberators", maxModels: 5, plan: true, melee: [
      { attacks: 2, hit: 3, wound: 3, rend: 1, damage: 1, directSix: true, otherModels: true },
      { attacks: 2, hit: 3, wound: 3, rend: 1, damage: 2, directSix: true, singleModel: true }
    ] }
  };

  function convolve(left, right) {
    const result = Array(left.length + right.length - 1).fill(0);
    left.forEach((leftProbability, leftDamage) => {
      right.forEach((rightProbability, rightDamage) => {
        result[leftDamage + rightDamage] += leftProbability * rightProbability;
      });
    });
    return result;
  }

  function damageDistribution(weapon, ward) {
    const rolls = weapon.profile.damageRolls || [weapon.profile.damage];
    let result = [];
    for (const roll of rolls) {
      const points = roll + weapon.damage - weapon.profile.damage;
      let distribution = [1];
      for (let point = 0; point < points; point += 1) {
        const blocked = ward === null ? 0 : (7 - ward) / 6;
        distribution = convolve(distribution, [blocked, 1 - blocked]);
      }
      distribution.forEach((probability, damage) => {
        result[damage] = (result[damage] || 0) + probability / rolls.length;
      });
    }
    return result;
  }

  function attackDistribution(weapon, save, ward, reroll, hitBonus) {
    const { profile } = weapon;
    const damage = damageDistribution(weapon, ward);
    const woundAndFailedSave = ((7 - profile.wound) / 6) * ((save - 1) / 6);
    const oneHit = damage.map(probability => probability * woundAndFailedSave);
    oneHit[0] += 1 - woundAndFailedSave;
    const twoHits = profile.extraHitSix ? convolve(oneHit, oneHit) : oneHit;
    const result = Array(Math.max(damage.length, twoHits.length)).fill(0);

    for (let roll = 1; roll <= 6; roll += 1) {
      const probability = reroll ? (roll === 1 ? 1 / 36 : 7 / 36) : 1 / 6;
      let outcome = [1];
      if (roll === 6 && weapon.directSix) outcome = damage;
      else if (roll !== 1 && (roll === 6 || roll + hitBonus >= profile.hit)) {
        outcome = roll === 6 && profile.extraHitSix ? twoHits : oneHit;
      }
      outcome.forEach((chance, amount) => { result[amount] += probability * chance; });
    }
    return result;
  }

  function tailAverage(distribution, descending) {
    let remaining = 0.2;
    let total = 0;
    for (let i = 0; i < distribution.length && remaining > 0; i += 1) {
      const damage = descending ? distribution.length - 1 - i : i;
      const probability = Math.min(remaining, distribution[damage]);
      total += damage * probability;
      remaining -= probability;
    }
    return total / 0.2;
  }

  function calculate({ unit, attack, models = 1, grudged = false, rune = false, cobaltAle = false, charged = false, stab = false, natural = false, ladz = false, hawk = false, lightning = false, plan = false, talon = false, ward = null }) {
    const unitProfile = profiles[unit];
    if (!unitProfile || !Object.hasOwn(unitProfile, attack) || (attack !== "melee" && attack !== "shooting")) {
      throw new Error("Invalid unit or attack type.");
    }
    const maxModels = unitProfile.maxModels || 1;
    if (!Number.isInteger(models) || models < 1 || models > maxModels) {
      throw new Error(`Model count must be between 1 and ${maxModels}.`);
    }
    if (ward !== null && (!Number.isInteger(ward) || ward < 2 || ward > 6)) {
      throw new Error("Ward must be between 2 and 6.");
    }

    const attackProfiles = Array.isArray(unitProfile[attack]) ? unitProfile[attack] : [unitProfile[attack]];
    const melee = attack === "melee";
    const reroll = melee && (unit === "hjulda" || unit === "clanshields") && grudged;
    const hitBonus = (unitProfile.drakkblud && rune ? 1 : 0) + (melee && unit === "stabbas" && stab ? 1 : 0) + (unitProfile.hawk && hawk ? 1 : 0) + (unitProfile.plan && plan ? 1 : 0);
    const attackBonus = melee ? (unitProfile.naturalDisaster && natural ? 1 : 0) + (unitProfile.getStuckIn && ladz ? 1 : 0) : 0;
    const weapons = attackProfiles.map(profile => ({
      profile,
      attacks: (profile.attacks + attackBonus + (melee && unit === "hjulda" && cobaltAle ? 2 : 0)) * (profile.singleModel ? 1 : profile.otherModels ? models - 1 : models),
      damage: profile.damage + (melee && charged && profile.chargeDamage ? profile.chargeDamage : 0) + (melee && unitProfile.lightning && lightning ? 1 : 0),
      directSix: Boolean(profile.directSix || (melee && profile.talon && talon)),
      hitBonus
    }));

    const results = [];
    for (let save = 2; save <= 7; save += 1) {
      let distribution = [1];
      for (const weapon of weapons) {
        const attackOutcomes = attackDistribution(weapon, save, ward, reroll, hitBonus);
        for (let attackIndex = 0; attackIndex < weapon.attacks; attackIndex += 1) {
          distribution = convolve(distribution, attackOutcomes);
        }
      }
      const damage = distribution.reduce((total, probability, amount) => total + amount * probability, 0);
      results.push({ save, low: tailAverage(distribution, false), damage, high: tailAverage(distribution, true) });
    }
    return { weapons, results };
  }

  return { profiles, calculate };
})();
