
import { PredictionResponse, SkinLesionPrediction, ChatMessage, AnalyticsData } from '@/types';
import { toast } from 'sonner';

const API_URL = 'https://api.skinscan.example'; // Replace with actual API URL

export async function uploadImage(file: File): Promise<PredictionResponse> {
  try {
    const formData = new FormData();
    formData.append('image', file);

    // For demo purposes, we'll simulate a response
    // In production, replace with actual API call
    // const response = await fetch(`${API_URL}/predict`, {
    //   method: 'POST',
    //   body: formData
    // });
    
    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }
    
    // return await response.json();

    // Simulate API response for demo
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const conditions = [
      'Melanoma',
      'Melanocytic Nevus', 
      'Basal Cell Carcinoma', 
      'Actinic Keratosis', 
      'Benign Keratosis', 
      'Dermatofibroma',
      'Vascular Lesion'
    ];
    
    const randomId = Math.random().toString(36).substring(2, 15);
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const randomConfidence = Math.random() * (0.99 - 0.6) + 0.6;
    
    return {
      id: randomId,
      condition: randomCondition,
      confidence: randomConfidence,
      gradcam_image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    };
  } catch (error) {
    console.error('Error uploading image:', error);
    toast.error('Failed to upload and analyze image');
    throw error;
  }
}

export async function fetchPredictionHistory(): Promise<SkinLesionPrediction[]> {
  try {
    // For demo purposes, we'll simulate a response
    // In production, replace with actual API call
    // const response = await fetch(`${API_URL}/logs`);
    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }
    // return await response.json();

    // Simulate API response for demo
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const conditions = [
      'Melanoma',
      'Melanocytic Nevus', 
      'Basal Cell Carcinoma', 
      'Actinic Keratosis', 
      'Benign Keratosis', 
      'Dermatofibroma',
      'Vascular Lesion'
    ];
    
    // Generate random prediction data
    const mockPredictions: SkinLesionPrediction[] = Array.from({ length: 15 }, (_, i) => {
      const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
      const randomConfidence = Math.random() * (0.99 - 0.6) + 0.6;
      const randomId = Math.random().toString(36).substring(2, 15);
      
      // Generate a date within the last 30 days
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      return {
        id: randomId,
        condition: randomCondition,
        confidence: randomConfidence,
        timestamp: date.toISOString(),
        image_url: "https://images.unsplash.com/photo-1577981693527-31c7ab0de233?q=80&w=100",
        gradcam_url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
      };
    });
    
    return mockPredictions;
  } catch (error) {
    console.error('Error fetching prediction history:', error);
    toast.error('Failed to load prediction history');
    throw error;
  }
}

export async function clearAllPredictions(): Promise<void> {
  try {
    // For demo purposes, we'll simulate a response
    // In production, replace with actual API call
    // const response = await fetch(`${API_URL}/clear-logs`, {
    //   method: 'DELETE'
    // });
    
    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }
    
    // Simulate API response for demo
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success('All prediction logs have been cleared');
  } catch (error) {
    console.error('Error clearing predictions:', error);
    toast.error('Failed to clear prediction logs');
    throw error;
  }
}

export async function sendChatMessage(message: string): Promise<ChatMessage> {
  try {
    // For demo purposes, we'll simulate a response
    // In production, replace with actual API call
    // const response = await fetch(`${API_URL}/chat`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({ message })
    // });
    
    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }
    
    // return await response.json();

    // Simulate API response for demo
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple responses based on message content
    let responseContent = '';
    const lowerCaseMessage = message.toLowerCase();
    
    if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
      responseContent = "Hello! I'm your SkinScan Assistant. I can help with questions about skin conditions, the app features, or analyzing your results. How can I assist you today?";
    } else if (lowerCaseMessage.includes('melanoma')) {
      responseContent = "Melanoma is the most serious type of skin cancer. It develops in the cells that produce melanin, the pigment that gives skin its color. Early detection is critical for successful treatment. The ABCDE rule can help identify potential melanomas: Asymmetry, Border irregularity, Color variations, Diameter larger than 6mm, and Evolving size, shape or color.";
    } else if (lowerCaseMessage.includes('hospital') || lowerCaseMessage.includes('doctor') || lowerCaseMessage.includes('clinic')) {
      responseContent = "For information about dermatology clinics and hospitals near you, please visit the Clinics section of our app where you can find an interactive map and contact information.";
    } else if (lowerCaseMessage.includes('basal cell')) {
      responseContent = "Basal cell carcinoma is the most common form of skin cancer. It rarely spreads beyond the original tumor site, but should be treated promptly. It often appears as a waxy bump, a flat flesh-colored or brown scar-like lesion, or a bleeding or scabbing sore that heals and returns.";
    } else if (lowerCaseMessage.includes('analysis') || lowerCaseMessage.includes('result')) {
      responseContent = "Our analysis provides an AI-based prediction for skin lesions. The system identifies potential skin conditions based on images and provides a confidence score. Remember that these results should be reviewed by a healthcare professional and are not a substitute for medical diagnosis.";
    } else {
      responseContent = "Thank you for your question. I'm focused on providing information about skin conditions, our app's features, and helping with understanding your scan results. Could you provide more details about your skin-related query?";
    }
    
    return {
      role: 'assistant',
      content: responseContent,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error sending chat message:', error);
    toast.error('Failed to send message');
    throw error;
  }
}

export async function fetchAnalyticsData(): Promise<AnalyticsData> {
  try {
    // For demo purposes, we'll simulate a response
    // In production, replace with actual API call
    // const response = await fetch(`${API_URL}/analytics`);
    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }
    // return await response.json();

    // Simulate API response for demo
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const conditions = [
      'Melanoma',
      'Melanocytic Nevus', 
      'Basal Cell Carcinoma', 
      'Actinic Keratosis', 
      'Benign Keratosis', 
      'Dermatofibroma',
      'Vascular Lesion'
    ];
    
    // Generate random distribution data
    const conditionDistribution = conditions.map(condition => ({
      condition,
      count: Math.floor(Math.random() * 30) + 1
    }));
    
    // Generate random confidence scores for each condition
    const confidenceScores = conditions.map(condition => ({
      condition,
      score: Math.random() * (0.99 - 0.7) + 0.7
    }));
    
    // Generate prediction trends for the last 7 days
    const predictionTrends = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 10) + 1
      };
    });
    
    return {
      conditionDistribution,
      confidenceScores,
      predictionTrends
    };
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    toast.error('Failed to load analytics data');
    throw error;
  }
}
