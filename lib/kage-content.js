// All KAGE copy lives here. KAGE is a fictional mask atelier; the contact details are placeholders.
export const nav = [
  ["#origins", "Origins"],
  ["#craft", "Craft"],
  ["#collection", "Collection"],
  ["#visit", "Visit"],
];

export const hero = {
  eyebrow: "An archive of masks and shadow",
  title: "KAGE",
  line: "the face a shadow keeps",
  text: "Hand-carved masks in the old manner: cypress, shell gesso and lacquer, finished by lamplight. Each one keeps a face that is not its own.",
  primary: ["#collection", "Enter the archive"],
  secondary: ["#origins", "Our origins"],
};

export const origins = {
  number: "02",
  title: "Origins",
  intro: "Read it as a handscroll: from right to left, one season at a time.",
  notes: [
    ["Before the stage", "Warriors wore iron menpo to hide their fear, and to hand it to the enemy."],
    ["The quiet years", "In peacetime the face moved indoors. Noh carvers learned to cut a mask that changes with the tilt of a head."],
    ["What we keep", "Kage holds both lines: the armour and the theatre, the guard and the gaze."],
  ],
};

export const craft = {
  number: "03",
  title: "The art of craft",
  intro: "A mask takes a season. Most of that time is waiting.",
  steps: [
    ["Hinoki", "檜", "Japanese cypress, seasoned for ten winters before the first cut."],
    ["Gofun", "胡粉", "A gesso of crushed oyster shell, laid in forty thin coats and polished by hand."],
    ["Urushi", "漆", "Lacquer cured in a dark, damp room. It hardens in humidity, never in heat."],
  ],
};

export const masks = [
  { id: "koomote", name: "Ko-omote", jp: "小面", note: "The young woman. Tilt her down and she grieves; lift her and she smiles.", meta: [["Wood", "Hinoki"], ["Finish", "Gofun, sumi"], ["Height", "21 cm"]] },
  { id: "hannya", name: "Hannya", jp: "般若", note: "Jealousy carved to the bone. From the front, rage. From above, sorrow.", meta: [["Wood", "Hinoki"], ["Finish", "Gofun, gold leaf eyes"], ["Height", "22 cm"]] },
  { id: "okina", name: "Okina", jp: "翁", note: "The old man who blesses the year. The oldest face on any stage.", meta: [["Wood", "Kiri"], ["Finish", "Gofun, horsehair"], ["Height", "19 cm"]] },
  { id: "kitsune", name: "Kitsune", jp: "狐", note: "The fox, messenger of the rice god. A trickster who keeps his word.", meta: [["Wood", "Hinoki"], ["Finish", "Urushi, sumi"], ["Height", "20 cm"]] },
];

export const finale = {
  number: "05",
  title: "Walk into the mist",
  text: "The archive opens by appointment, one visitor at a time, in a room lit as the carvers lit it.",
  primary: ["mailto:studio@kage.example?subject=Private%20viewing", "Request a viewing"],
  secondary: ["#top", "Return to the beginning"],
};

export const footer = {
  closing: "For the sake of quiet and craft.",
  columns: [
    ["Archive", [["#origins", "Origins"], ["#craft", "Craft"], ["#collection", "Collection"]]],
    ["Studio", [["#visit", "Visits by appointment"], ["mailto:studio@kage.example", "studio@kage.example"]]],
    ["Follow", [["https://example.com/journal", "Journal"], ["https://example.com/instagram", "Instagram"]]],
  ],
  legal: "© 2026 KAGE. A fictional atelier.",
  credit: "Illustrations generated for this site with Higgsfield.",
};
