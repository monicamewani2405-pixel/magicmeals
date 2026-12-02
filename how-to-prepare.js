/* =========================================================
   how-to-prepare.js: the ONE source of the "how to prepare" steps (order changed 2 Dec 2026: boiling water goes in first, then the contents).
   Read by main.js (product page: the steps list and the video-section cards), scenes/scene-data.js (pinned scene cards)
   and heroes/home.js (static How It Works). Do not put a water amount here: it is printed on the back of each pack,
   and each product keeps its own figure in its product facts.
   ========================================================= */
window.HOW_TO_PREPARE = {
  steps: [
    { title: 'Add boiling water', text: 'Pour boiling water into a bowl, as mentioned on the back of the packet.' },
    { title: 'Tear', text: 'Open the pouch and remove the oxygen absorber.' },
    { title: 'Pour', text: 'Empty the contents into the boiling water.' },
    { title: 'Eat', text: 'Cover and wait for 5–7 minutes, stir well and enjoy.' }
  ],
  // The OLD order (contents first, then water). The pinned "How It Works" animations (scenes/) still play tear, pour, water, eat,
  // so their step cards keep this wording until the animations are redrawn (scenes/scene-data.js reads it). Delete when they are.
  legacySteps: [
    { title: 'Tear', text: 'Open the pouch and remove the oxygen absorber.' },
    { title: 'Pour', text: 'Empty the contents into the bowl.' },
    { title: 'Add hot water', text: 'Add hot water as mentioned on the back of the packet.' },
    { title: 'Eat', text: 'Cover and wait for 5–7 minutes, stir well and enjoy.' }
  ],
  // Aam Ras only (cold water, mixer): the order is the same, water first, then the contents
  coldSteps: [
    { title: 'Add cold water', text: 'Pour cold water into a bowl, as mentioned on the back of the packet.' },
    { title: 'Tear', text: 'Open the pouch and remove the oxygen absorber.' },
    { title: 'Pour', text: 'Empty the contents into the water.' },
    { title: 'Blend', text: 'Grind it in a mixer for 30 seconds, stir well and serve.' }
  ],
  note: 'The pouch contains an oxygen absorber sachet. Do not eat it.'
};
