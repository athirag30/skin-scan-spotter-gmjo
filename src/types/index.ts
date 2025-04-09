
export interface SkinLesionPrediction {
  id: string;
  condition: string;
  confidence: number;
  timestamp: string;
  image_url: string;
  gradcam_url?: string;
}

export interface PredictionResponse {
  id: string;
  condition: string;
  confidence: number;
  gradcam_image?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  specialty: string[];
  position: [number, number]; // [lat, lng]
  rating?: number;
}

export type ConditionType = 
  | 'Melanoma' 
  | 'Melanocytic Nevus' 
  | 'Basal Cell Carcinoma' 
  | 'Actinic Keratosis' 
  | 'Benign Keratosis' 
  | 'Dermatofibroma'
  | 'Vascular Lesion';

export type SeverityLevel = 'Low' | 'Moderate' | 'High';

export interface AnalyticsData {
  conditionDistribution: {
    condition: string;
    count: number;
  }[];
  confidenceScores: {
    condition: string;
    score: number;
  }[];
  predictionTrends: {
    date: string;
    count: number;
  }[];
}
