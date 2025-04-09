
import { useState, useRef, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { uploadImage } from '@/lib/api';
import { getSeverity, getSeverityColor, getConditionDescription } from '@/lib/helpers';
import type { PredictionResponse } from '@/types';

export default function UploadPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) return;
    
    // Validate file type
    if (!file.type.includes('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    // Generate preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    handleUpload(file);
  };
  
  const handleUpload = async (file: File) => {
    try {
      setIsUploading(true);
      setPrediction(null);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + 10;
          return newProgress > 90 ? 90 : newProgress;
        });
      }, 200);
      
      // Upload and process image
      const result = await uploadImage(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Short delay to show 100% progress
      setTimeout(() => {
        setPrediction(result);
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
      
    } catch (error) {
      console.error('Upload failed:', error);
      setIsUploading(false);
      setUploadProgress(0);
      toast.error('Failed to analyze image. Please try again.');
    }
  };
  
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="py-8 px-4 md:px-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Skin Lesion Analysis</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Upload an image of a skin lesion for AI-powered analysis and detection
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="text-xl">Upload Image</CardTitle>
          </CardHeader>
          <CardContent>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            
            <div 
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-lg p-6 cursor-pointer text-center transition-all hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                previewUrl ? 'border-blue-300' : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              {previewUrl ? (
                <div className="flex flex-col items-center">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="max-h-48 object-contain mb-4 rounded-lg shadow-sm" 
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Click to upload a different image
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center py-6">
                  <Upload className="h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                    Click to upload an image
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Supported formats: JPG, PNG, JPEG
                  </p>
                </div>
              )}
            </div>
            
            {isUploading && (
              <div className="mt-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Analyzing image...
                </p>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className={`shadow-md border-0 ${!prediction ? 'opacity-70' : ''}`}>
          <CardHeader>
            <CardTitle className="text-xl">Analysis Result</CardTitle>
          </CardHeader>
          <CardContent>
            {prediction ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-100">Analysis Complete</p>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Identified Condition:</p>
                    <div className="flex items-center mt-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {prediction.condition}
                      </h3>
                      <Badge 
                        className={`ml-2 ${getSeverityColor(getSeverity(prediction.condition))}`}
                      >
                        {getSeverity(prediction.condition)} Risk
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Confidence Score:</p>
                    <div className="mt-1 flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                        <div 
                          className="bg-medical-blue h-2.5 rounded-full" 
                          style={{ width: `${Math.round(prediction.confidence * 100)}%` }}
                        ></div>
                      </div>
                      <span className="ml-2 font-medium text-gray-900 dark:text-white">
                        {Math.round(prediction.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Description:</p>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {getConditionDescription(prediction.condition)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertCircle className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400">
                  Upload an image to view the analysis results
                </p>
              </div>
            )}
          </CardContent>
          
          {prediction && prediction.gradcam_image && (
            <CardFooter className="flex flex-col items-start border-t border-gray-200 dark:border-gray-800 pt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Analysis Heatmap (Grad-CAM):
              </p>
              <div className="w-full">
                <img 
                  src={prediction.gradcam_image} 
                  alt="Grad-CAM visualization" 
                  className="rounded-lg max-h-40 mx-auto" 
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                  The heatmap highlights areas of the image that influenced the AI's decision
                </p>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>
      
      <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
        <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Important Note</h3>
        <p className="text-sm text-blue-700 dark:text-blue-400">
          This tool provides AI-assisted analysis and should not replace professional medical diagnosis. 
          If you have concerns about a skin condition, please consult with a dermatologist or healthcare provider.
        </p>
      </div>
    </div>
  );
}
