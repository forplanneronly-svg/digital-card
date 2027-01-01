import type { DialogueTree, InteractableDef } from './types';

/** Logical room canvas coordinates matching the 16:9 illustrated room (1280 x 720) */
export const ROOM_WIDTH = 1280;
export const ROOM_HEIGHT = 720;

/** Walkable outer bounding box for Helmut's feet on the illustrated floor */
export const WALK_BOUNDS = {
  minX: 185,
  maxX: 1012,
  minY: 558,
  maxY: 695,
};

/**
 * Safe walkable floor polygon traced inside the open wooden planks and rug,
 * leaving clearance for Helmut's sprite/shadow away from the mirror frame,
 * door baseboard, desk drawers, office chair wheels, backpack/dumbbells,
 * and bottom-right ottoman of room_bg_v4_1797720449854.jpg.
 */
export const WALK_POLYGON: Array<[number, number]> = [
  [185, 695],
  [255, 625],
  [395, 558],
  [518, 592],
  [652, 560],
  [790, 566],
  [845, 560],
  [900, 592],
  [975, 608],
  [1012, 638],
  [1005, 695],
];

export interface RoomInteractable extends InteractableDef {
  /** Visual marker diamond position above the illustrated object */
  markerX: number;
  markerY: number;
  /** Clickable hotspot box center in logical coordinates */
  clickX: number;
  clickY: number;
  clickRadius: number;
}

export const ROOM_INTERACTABLES: RoomInteractable[] = [
  {
    id: 'computer',
    label: 'Computer',
    promptVerb: 'Use PC',
    x: 645,
    y: 572,
    radius: 120,
    markerX: 612,
    markerY: 165,
    clickX: 625,
    clickY: 280,
    clickRadius: 125,
    isPrimary: true,
    action: 'open_computer',
  },
  {
    id: 'wardrobe',
    label: 'Mirror',
    promptVerb: 'Look',
    x: 255,
    y: 642,
    radius: 120,
    markerX: 152,
    markerY: 325,
    clickX: 112,
    clickY: 420,
    clickRadius: 115,
    dialogueStartNodeId: 'wardrobe_1',
  },
  {
    id: 'door',
    label: 'Rings & Door',
    promptVerb: 'Check',
    x: 385,
    y: 572,
    radius: 115,
    markerX: 312,
    markerY: 145,
    clickX: 312,
    clickY: 340,
    clickRadius: 105,
    dialogueStartNodeId: 'door_1',
  },
  {
    id: 'plushie',
    label: 'Seal',
    promptVerb: 'Pet',
    x: 485,
    y: 596,
    radius: 110,
    markerX: 458,
    markerY: 325,
    clickX: 458,
    clickY: 378,
    clickRadius: 56,
    dialogueStartNodeId: 'plushie_1',
  },
  {
    id: 'pc_case',
    label: 'PC Case',
    promptVerb: 'Admire',
    x: 790,
    y: 576,
    radius: 115,
    markerX: 848,
    markerY: 205,
    clickX: 848,
    clickY: 295,
    clickRadius: 85,
    dialogueStartNodeId: 'pc_case_1',
  },
  {
    id: 'ottoman',
    label: 'Drawings',
    promptVerb: 'Inspect',
    x: 975,
    y: 650,
    radius: 125,
    markerX: 1142,
    markerY: 505,
    clickX: 1142,
    clickY: 575,
    clickRadius: 90,
    dialogueStartNodeId: 'ottoman_1',
  },
];

export const ROOM_DIALOGUES: DialogueTree = {
  plushie_1: {
    id: 'plushie_1',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'happy',
    text: 'My round white plush seal is loafing right beside the vertical monitor, staring at nothing with zero thoughts behind those tiny eyes.',
    choices: [
      {
        id: 'plushie_pat',
        label: 'Boop its nose',
        nextNodeId: 'plushie_pat_reply',
        setFlags: { pattedPlushie: true },
      },
      {
        id: 'plushie_leave',
        label: 'Leave it be',
        bubbleAfter: 'Stay chonky, king.',
      },
    ],
  },
  plushie_pat_reply: {
    id: 'plushie_pat_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'happy',
    text: '*Boop.*',
    bubbleAfter: 'Boop.',
  },

  pc_case_1: {
    id: 'pc_case_1',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'smirk',
    text: 'My white glass PC case with the new GPU inside. Honestly, this car goes pure VROM VROM.',
    choices: [
      {
        id: 'pc_case_happy',
        label: 'Be happy',
        nextNodeId: 'pc_case_happy_reply',
      },
      {
        id: 'pc_case_very_happy',
        label: 'Be very happy',
        nextNodeId: 'pc_case_very_happy_reply',
      },
    ],
  },
  pc_case_happy_reply: {
    id: 'pc_case_happy_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'happy',
    text: 'Nice. Runs super smooth. Totally worth it.',
    bubbleAfter: 'VROM VROM.',
  },
  pc_case_very_happy_reply: {
    id: 'pc_case_very_happy_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'excited',
    text: 'VROM VROM!! OH YEAH, NEW GPU BABY!! I could actually shed a tear of pure ray-traced joy right now.',
    bubbleAfter: 'VROM VROM!!',
  },

  ottoman_1: {
    id: 'ottoman_1',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'thinking',
    text: 'A thick black sketchbook sits neatly on top of the grey storage ottoman.',
    choices: [
      {
        id: 'ott_read',
        label: 'Flip through the drawings',
        nextNodeId: 'ottoman_read_reply',
        setFlags: { readNotebook: true },
      },
      {
        id: 'ott_close',
        label: 'Leave it closed',
        bubbleAfter: 'Save the gallery tour for later.',
      },
    ],
  },
  ottoman_read_reply: {
    id: 'ottoman_read_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'smirk',
    text: 'Okay, let’s see… anime girls, anime girls, catgirls… Yep. This is a masterpiece.',
    bubbleAfter: 'Peak art.',
  },

  door_1: {
    id: 'door_1',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'thinking',
    text: 'The front door. Above it hangs my pull-up bar with two wooden gymnastic rings.',
    choices: [
      {
        id: 'door_rings',
        label: 'Do a quick warm-up on the rings',
        nextNodeId: 'door_rings_reply',
      },
      {
        id: 'door_exit',
        label: 'Head out the door right now',
        nextNodeId: 'door_exit_reply',
      },
    ],
  },
  door_rings_reply: {
    id: 'door_rings_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'annoyed',
    text: "Nope — not doing pull-ups today. My left arm still hasn't healed yet. Definitely don't want to make it worse.",
    bubbleAfter: 'Left arm still hurts.',
  },
  door_exit_reply: {
    id: 'door_exit_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'shocked',
    text: "Wait — it's freezing out there, and Karina literally just sent me a link on Tandem. I should check what's on my PC first.",
    bubbleAfter: 'PC first!',
  },

  wardrobe_1: {
    id: 'wardrobe_1',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'neutral',
    text: 'The tall mirrored sliding wardrobe. Catching my reflection as I walk past.',
    choices: [
      {
        id: 'ward_look',
        label: 'Give myself a closer look',
        nextNodeId: 'wardrobe_hot_reply',
        setFlags: { admiredMirror: true },
      },
      {
        id: 'ward_leave',
        label: 'Step away',
        bubbleAfter: 'No time for a photoshoot.',
      },
    ],
  },
  wardrobe_hot_reply: {
    id: 'wardrobe_hot_reply',
    speaker: 'helmut',
    speakerName: 'Helmut',
    expression: 'smirk',
    text: "Dang… I'm looking really good today. As always, honestly.",
    bubbleAfter: 'Dang, looking good.',
  },
};
