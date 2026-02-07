
export enum Step {
  EMAIL = 'EMAIL',
  PHOTO_FRONT_1 = 'PHOTO_FRONT_1',
  PHOTO_FRONT_2 = 'PHOTO_FRONT_2',
  REVIEW = 'REVIEW',
  SUCCESS = 'SUCCESS',
  ADMIN = 'ADMIN'
}

export interface UserRegistration extends UserData {
  id?: number;
  timestamp: string;
  synced?: boolean;
}

export interface UserData {
  email: string;
  photoFront1: string | null;
  photoFront2: string | null;
}

export interface AnalysisResult {
  isValid: boolean;
  feedback: string;
}
