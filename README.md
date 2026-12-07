# Spearhead Damage Calculator

A mobile-friendly calculator for Drakkblud's Clanguard, Yndrasta's Spearhead, Vigilant Brotherhood, the Bloodcrave Hunt, Bad Mood Madmob, and Ironjawz Bigmob. Open `index.html` in a browser to use it; no build step or dependencies are required.

Choose a unit and attack type, set the relevant conditions, and compare expected damage against saves of 2+ through 7+. The 7+ row represents any impossible save. Rend is shown in the weapon profile but is not applied to these results; choose the appropriate save row yourself. Each successful hit that wounds is saved separately: successful saves negate that attack's damage, and failed saves allow it through. Hjulda's unmodified hit rolls of 6 deal damage without a wound or save roll.

Each outcome shows the average of the lowest 20% of results in red, the overall average in the center, and the average of the highest 20% in green. When a damage value straddles the 20% boundary, only the necessary share of its probability is included. These values are not guaranteed damage.

Enable Ward and choose a target from 2+ to 6+ to roll separately against each point of damage, including mortal damage. When Hjulda or Clanshields has a grudge, that unit re-rolls hit rolls of 1 against targets; their grudge settings are independent. Ragnisson's Cobalt Ale adds 2 attacks to Hjulda. Rune of Burning adds 1 to hit rolls for all units in Drakkblud's Clanguard, including shooting attacks. Multi-weapon units combine their weapon profiles against the same save shown in each row. If the weapons' different Rend values produce different saves, their combined row will not reflect that difference. Charged adds 1 damage to the Blood Knights' first weapon only. Each Vargheist hit roll of 6 generates two hits. Stab 'Em Good! adds 1 to Moonclan Stabbas' hit rolls. Natural Disaster and Get Stuck In Ladz! each add 1 attack per model to eligible Ironjawz units. Hawk of the Celestial Skies adds 1 to hit rolls for all units in Yndrasta's Spearhead, and Lightning Strikes adds 1 damage to Vanquishers. Plan the Attack adds 1 to hit rolls for all Vigilant Brotherhood units; Morrda's Talon gives the Lord-Vigilant's first weapon Crit (Mortal). Liberators always retain the second weapon's model, with the other models using the first weapon. Conditional Rend abilities are displayed but do not automatically change Rend. Natural 1s fail and natural 6s succeed for hit, wound, and possible saves. Damage D3 and D3+2 are rolled independently for each successful attack. Other rules not listed in the app are not included.

## GitHub Pages

Put these files in a GitHub repository. In **Settings > Pages**, choose **Deploy from a branch**, select the branch containing the files and the repository root, and save. Open the published Pages URL on your phone. The app does not send data to a server.

## Tests

Run a local web server from the project directory (for example, `python -m http.server 8000`) and open `/tests/calculator.html` and `/tests/interface.html` on that server. Each displays the number of passed tests and any failures. The interface tests require a server because browsers restrict access between local files.
