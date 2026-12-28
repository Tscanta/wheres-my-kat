export interface DialogueLine {
  speaker: string;
  text: string;
  portraitColor?: number; // temporary color until you plug in Aseprite PNG portraits
}

export interface PuzzleData {
  id: string;
  type: 'binary' | 'debug' | 'logic' | 'cipher' | 'sequence' | 'riddle';
  title: string;
  prompt: string;
  answer: string;
  hint: string;
  points: number;
}

export interface RoomObject {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  kind: 'story' | 'puzzle';
  dialogue?: DialogueLine[];
  puzzle?: PuzzleData;
  grantsKey?: boolean;
  isSecret?: boolean; // true = hidden object (no label, blends into the floor)
}

export interface EndingChoice {
  title: string;
  prompt: string;
  optionA: {
    label: string;
    dialogue: DialogueLine[];
  };
  optionB: {
    label: string;
    dialogue: DialogueLine[];
  };
}

export interface LevelConfig {
  id: number;
  name: string;
  floorColor: number;
  playerStart: { x: number; y: number };
  doorPos: { x: number; y: number };
  requiredKeys: number; // door unlocks once keys >= requiredKeys (3)
  introDialogue: DialogueLine[];
  objects: RoomObject[];
  endingChoice?: EndingChoice;
}