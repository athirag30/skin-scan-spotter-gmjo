
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, History, ListFilter, Trash2, Loader2 } from 'lucide-react';
import { fetchPredictionHistory, clearAllPredictions } from '@/lib/api';
import { getSeverity, getSeverityColor, formatDate } from '@/lib/helpers';
import { SkinLesionPrediction, ConditionType } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Dashboard() {
  const [predictions, setPredictions] = useState<SkinLesionPrediction[]>([]);
  const [filteredPredictions, setFilteredPredictions] = useState<SkinLesionPrediction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  
  // Filter states
  const [selectedCondition, setSelectedCondition] = useState<string>('all');
  const [confidenceRange, setConfidenceRange] = useState<number[]>([0, 100]);
  
  const conditionOptions: Array<{ value: string, label: string }> = [
    { value: 'all', label: 'All Conditions' },
    { value: 'Melanoma', label: 'Melanoma' },
    { value: 'Melanocytic Nevus', label: 'Melanocytic Nevus' },
    { value: 'Basal Cell Carcinoma', label: 'Basal Cell Carcinoma' },
    { value: 'Actinic Keratosis', label: 'Actinic Keratosis' },
    { value: 'Benign Keratosis', label: 'Benign Keratosis' },
    { value: 'Dermatofibroma', label: 'Dermatofibroma' },
    { value: 'Vascular Lesion', label: 'Vascular Lesion' },
  ];
  
  useEffect(() => {
    loadPredictions();
  }, []);
  
  useEffect(() => {
    applyFilters();
  }, [predictions, selectedCondition, confidenceRange]);
  
  const loadPredictions = async () => {
    try {
      setIsLoading(true);
      const data = await fetchPredictionHistory();
      setPredictions(data);
    } catch (error) {
      console.error('Failed to load predictions:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const applyFilters = () => {
    let filtered = [...predictions];
    
    // Filter by condition
    if (selectedCondition !== 'all') {
      filtered = filtered.filter(pred => pred.condition === selectedCondition);
    }
    
    // Filter by confidence range
    const minConfidence = confidenceRange[0] / 100;
    const maxConfidence = confidenceRange[1] / 100;
    filtered = filtered.filter(
      pred => pred.confidence >= minConfidence && pred.confidence <= maxConfidence
    );
    
    setFilteredPredictions(filtered);
  };
  
  const handleClearLogs = async () => {
    try {
      setIsClearing(true);
      await clearAllPredictions();
      setPredictions([]);
      setOpenDialog(false);
    } catch (error) {
      console.error('Failed to clear logs:', error);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="py-8 px-4 md:px-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Prediction History</h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage your previous skin lesion analysis results
          </p>
        </div>
        
        <Button 
          variant="destructive" 
          size="sm"
          className="mt-4 md:mt-0"
          onClick={() => setOpenDialog(true)}
          disabled={predictions.length === 0 || isLoading}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Clear History
        </Button>
      </div>
      
      <Card className="mb-8">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center">
            <ListFilter className="mr-2 h-4 w-4" />
            Filter Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Condition Type
              </label>
              <Select 
                value={selectedCondition} 
                onValueChange={setSelectedCondition}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  {conditionOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Confidence Score Range: {confidenceRange[0]}% - {confidenceRange[1]}%
              </label>
              <Slider 
                defaultValue={[0, 100]} 
                min={0} 
                max={100} 
                step={1} 
                value={confidenceRange}
                onValueChange={setConfidenceRange}
                className="py-4"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-medical-blue" />
          <span className="ml-3 text-lg text-gray-700 dark:text-gray-300">Loading predictions...</span>
        </div>
      ) : filteredPredictions.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPredictions.map(prediction => (
            <Card key={prediction.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img 
                  src={prediction.image_url} 
                  alt={`Skin lesion - ${prediction.condition}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {prediction.condition}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(prediction.timestamp)}
                    </p>
                  </div>
                  <Badge className={getSeverityColor(getSeverity(prediction.condition))}>
                    {getSeverity(prediction.condition)}
                  </Badge>
                </div>
                <div className="mt-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Confidence:</p>
                  <div className="flex items-center">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                      <div 
                        className="bg-medical-blue h-2 rounded-full" 
                        style={{ width: `${Math.round(prediction.confidence * 100)}%` }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm font-medium">
                      {Math.round(prediction.confidence * 100)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-8 text-center">
          <div className="flex flex-col items-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">
              No predictions found
            </h3>
            {predictions.length > 0 ? (
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                Try adjusting your filters or upload more skin images for analysis
              </p>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                You haven't uploaded any images for analysis yet. 
                Visit the upload page to analyze your first skin lesion image.
              </p>
            )}
          </div>
        </div>
      )}
      
      <AlertDialog open={openDialog} onOpenChange={setOpenDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Prediction History?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All your previous skin lesion analysis results will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleClearLogs}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
              disabled={isClearing}
            >
              {isClearing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isClearing ? 'Clearing...' : 'Clear All'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
