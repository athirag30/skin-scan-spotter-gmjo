
import {
  PredictionResponse,
  SkinLesionPrediction,
  ChatMessage,
  AnalyticsData
} from '@/types';

import { toast } from 'sonner';

const API_URL = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:5000'
).replace(/\/$/, '');

const STORAGE_KEY = 'skinscan_prediction_history';

// ==========================================
// LOCAL PREDICTION STORAGE
// ==========================================

function readHistory(): SkinLesionPrediction[] {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return [];
  }

  const records = JSON.parse(stored);

  if (!Array.isArray(records)) {
    throw new Error('Invalid prediction history');
  }

  return records;
}

function writeHistory(
  records: SkinLesionPrediction[]
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(records)
  );
}

// ==========================================
// IMAGE THUMBNAIL
// ==========================================

async function createThumbnail(
  file: File
): Promise<string> {

  return new Promise((resolve, reject) => {

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {

      try {

        const canvas = document.createElement('canvas');

        const maxSize = 320;

        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.max(
          1,
          Math.round(image.width * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.height * scale)
        );

        const context = canvas.getContext('2d');

        if (!context) {
          throw new Error('Unable to create thumbnail');
        }

        context.fillStyle = '#ffffff';

        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(
          canvas.toDataURL('image/jpeg', 0.7)
        );

      } catch (error) {

        reject(error);

      } finally {

        URL.revokeObjectURL(url);

      }
    };

    image.onerror = () => {

      URL.revokeObjectURL(url);

      reject(
        new Error('Unable to read image')
      );

    };

    image.src = url;

  });
}

// ==========================================
// SAVE PREDICTION
// ==========================================

export async function savePrediction(
  prediction: PredictionResponse,
  file?: File
): Promise<void> {

  let imageUrl = '';

  if (file) {

    try {

      imageUrl = await createThumbnail(file);

    } catch {

      toast.warning(
        'Image preview could not be saved. Saving prediction only.'
      );

    }
  }

  const record: SkinLesionPrediction = {

    id: prediction.id,

    condition: prediction.condition,

    confidence: prediction.confidence,

    timestamp: new Date().toISOString(),

    image_url: imageUrl

  };

  const history = readHistory();

  const updatedHistory = [

    record,

    ...history.filter(
      item => item.id !== record.id
    )

  ];

  try {

    writeHistory(updatedHistory);

  } catch (error) {

    if (!record.image_url) {
      throw error;
    }

    // If image storage fails, try saving
    // the prediction without its thumbnail.

    record.image_url = '';

    writeHistory(updatedHistory);

    toast.warning(
      'Storage is limited. Prediction saved without image.'
    );

  }
}

// ==========================================
// REAL SKIN LESION PREDICTION
// ==========================================

export async function uploadImage(
  file: File
): Promise<PredictionResponse> {

  try {

    const formData = new FormData();

    formData.append('file', file);

    const response = await fetch(
      `${API_URL}/predict`,
      {
        method: 'POST',
        body: formData
      }
    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.error ||
        `Server error: ${response.status}`
      );

    }

    const conditionMap: Record<string, string> = {

      'Actinic Keratoses and Intraepithelial Carcinomae (akiec)':
        'Actinic Keratosis',

      'Basal Cell Carcinoma (bcc)':
        'Basal Cell Carcinoma',

      'Benign Keratosis-like Lesions (bkl)':
        'Benign Keratosis',

      'Dermatofibroma (df)':
        'Dermatofibroma',

      'Melanocytic Nevi (nv)':
        'Melanocytic Nevus',

      'Vascular Lesions (vasc)':
        'Vascular Lesion',

      'Melanoma (mel)':
        'Melanoma'

    };

    const confidence = Number(data.confidence);

    if (
      typeof data.prediction !== 'string' ||
      !Number.isFinite(confidence) ||
      confidence < 0 ||
      confidence > 1
    ) {

      throw new Error(
        'Invalid prediction received from server'
      );

    }

    return {

      id:
        globalThis.crypto?.randomUUID?.() ??
        `scan-${Date.now()}-${Math.random()
          .toString(36).slice(2)}`,

      condition:
        conditionMap[data.prediction] ||
        data.prediction,

      confidence,

      gradcam_image: data.gradcam_image

    };

  } catch (error) {

    console.error(
      'Error uploading image:',
      error
    );

    toast.error(
      error instanceof Error
        ? error.message
        : 'Failed to analyze image'
    );

    throw error;

  }
}

// ==========================================
// FETCH REAL PREDICTION HISTORY
// ==========================================

export async function fetchPredictionHistory():
  Promise<SkinLesionPrediction[]> {

  return readHistory().sort(

    (a, b) =>
      new Date(b.timestamp).getTime() -
      new Date(a.timestamp).getTime()

  );
}

// ==========================================
// DELETE INDIVIDUAL PREDICTION
// ==========================================

export async function deletePrediction(
  id: string
): Promise<void> {

  const history = readHistory();

  const updatedHistory = history.filter(
    item => item.id !== id
  );

  writeHistory(updatedHistory);

  toast.success('Prediction deleted');

}

// ==========================================
// CLEAR ALL HISTORY
// ==========================================

export async function clearAllPredictions():
  Promise<void> {

  localStorage.removeItem(STORAGE_KEY);

  toast.success(
    'All locally saved predictions have been cleared'
  );

}

// ==========================================
// MEDICAL ASSISTANT
// ==========================================

export async function sendChatMessage(
  message: string,
  history: ChatMessage[] = []
): Promise<ChatMessage> {

  try {

    const response = await fetch(
      `${API_URL}/chat`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          message,
          history: history.slice(-12)
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.error ||
        'Medical Assistant is unavailable'
      );

    }

    return {

      role: 'assistant',

      content: data.content,

      timestamp: new Date().toISOString()

    };

  } catch (error) {

    console.error(
      'Error sending chat message:',
      error
    );

    toast.error(
      error instanceof Error
        ? error.message
        : 'Failed to send message'
    );

    throw error;

  }
}

// ==========================================
// LOCAL DATE FORMAT
// ==========================================

function localDateKey(date: Date): string {

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;

}

// ==========================================
// REAL ANALYTICS
// ==========================================

export async function fetchAnalyticsData():
  Promise<AnalyticsData> {

  const history =
    await fetchPredictionHistory();

  const conditions = new Map<
    string,
    { count: number; totalConfidence: number }
  >();

  history.forEach(prediction => {

    const existing = conditions.get(
      prediction.condition
    ) || {

      count: 0,
      totalConfidence: 0

    };

    existing.count += 1;

    existing.totalConfidence +=
      prediction.confidence;

    conditions.set(
      prediction.condition,
      existing
    );

  });

  const conditionDistribution =
    Array.from(conditions.entries()).map(
      ([condition, values]) => ({

        condition,
        count: values.count

      })
    );

  const confidenceScores =
    Array.from(conditions.entries()).map(
      ([condition, values]) => ({

        condition,

        score:
          values.totalConfidence /
          values.count

      })
    );

  const predictionTrends = Array.from(
    { length: 7 },

    (_, index) => {

      const date = new Date();

      date.setDate(
        date.getDate() - (6 - index)
      );

      const dateKey = localDateKey(date);

      const count = history.filter(
        prediction =>
          localDateKey(
            new Date(prediction.timestamp)
          ) === dateKey
      ).length;

      return {
        date: dateKey,
        count
      };

    }
  );

  return {

    conditionDistribution,

    confidenceScores,

    predictionTrends

  };

}
