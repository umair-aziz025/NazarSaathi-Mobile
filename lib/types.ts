export type Language = 'en' | 'ur';

export type VisionMode = 'look' | 'reading';

export type ModelSpeed = 'fast' | 'detailed';

export type ThemeMode = 'system' | 'light' | 'dark';

export type CameraFacing = 'front' | 'back';

export type DetectionDensity = 'standard' | 'more' | 'focus';

export type AppSettings = {
  language: Language;
  theme: ThemeMode;
  visionMode: VisionMode;
  modelSpeed: ModelSpeed;
  density: DetectionDensity;
  narrationEnabled: boolean;
  autoScanEnabled: boolean;
  zoom: number;
  cameraFacing: CameraFacing;
  onboarded: boolean;
  permissionsOnboarded: boolean;
  voiceControlEnabled: boolean;
  spokenFeedbackEnabled: boolean;
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ur',
  theme: 'light',
  visionMode: 'look',
  modelSpeed: 'fast',
  density: 'standard',
  narrationEnabled: true,
  autoScanEnabled: false,
  zoom: 1,
  cameraFacing: 'back',
  onboarded: false,
  permissionsOnboarded: false,
  voiceControlEnabled: false,
  spokenFeedbackEnabled: true,
};

export type DetectedObject = {
  label: string;
  confidence: number;
  bbox?: { x: number; y: number; width: number; height: number };
};

export type VoiceCommandResult = {
  action: string;
  rawText: string;
  matched: boolean;
};

export type CheckpointView = {
  code: string;
  nameEn: string;
  nameUr: string;
  descriptionEn: string;
  descriptionUr: string;
  neighbors: string[];
};
