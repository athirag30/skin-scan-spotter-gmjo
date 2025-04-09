
import { ConditionType, SeverityLevel } from '@/types';

export function getSeverity(condition: string): SeverityLevel {
  switch (condition as ConditionType) {
    case 'Melanoma':
    case 'Basal Cell Carcinoma':
      return 'High';
    case 'Actinic Keratosis':
    case 'Vascular Lesion':
      return 'Moderate';
    case 'Melanocytic Nevus':
    case 'Benign Keratosis':
    case 'Dermatofibroma':
      return 'Low';
    default:
      return 'Low';
  }
}

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case 'High':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
    case 'Moderate':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
    case 'Low':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    default:
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
  }
}

export function getConditionDescription(condition: string): string {
  switch (condition as ConditionType) {
    case 'Melanoma':
      return 'A serious form of skin cancer that begins in melanocytes. Early detection is critical for treatment.';
    case 'Basal Cell Carcinoma':
      return 'The most common type of skin cancer. It rarely spreads but can cause significant local damage if untreated.';
    case 'Melanocytic Nevus':
      return 'A common mole, usually benign but should be monitored for changes in appearance.';
    case 'Actinic Keratosis':
      return 'A pre-cancerous growth caused by sun damage that may develop into squamous cell carcinoma if untreated.';
    case 'Benign Keratosis':
      return 'A non-cancerous skin growth that appears as a waxy, stuck-on-the-skin growth, common in older adults.';
    case 'Dermatofibroma':
      return 'A benign skin growth that usually appears as a hard, small growth that may be raised or flat.';
    case 'Vascular Lesion':
      return 'An abnormality of blood vessels that can appear as various skin discolorations or growths.';
    default:
      return 'Information not available for this condition.';
  }
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

// Convert base64 to blob for image upload
export function base64toBlob(base64Data: string, contentType = ''): Blob {
  const sliceSize = 512;
  const byteCharacters = atob(base64Data.split(',')[1]);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
}
