
import { useState, useRef, ChangeEvent } from 'react';

import { Button } from '@/components/ui/button';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';

import { Progress } from '@/components/ui/progress';

import { toast } from 'sonner';

import {
  Upload,
  AlertCircle,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';

import {
  uploadImage,
  savePrediction
} from '@/lib/api';

import {
  getConditionDescription
} from '@/lib/helpers';

import type {
  PredictionResponse
} from '@/types';

export default function UploadPage() {

  const [isUploading, setIsUploading] =
    useState(false);

  const [uploadProgress, setUploadProgress] =
    useState(0);

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null);

  const [prediction, setPrediction] =
    useState<PredictionResponse | null>(null);

  const [saveHistory, setSaveHistory] =
    useState(false);

  const [saveImage, setSaveImage] =
    useState(false);

  const [historySaved, setHistorySaved] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {

    setIsUploading(true);

    setPrediction(null);

    setHistorySaved(false);

    setUploadProgress(0);

    const progressInterval = setInterval(() => {

      setUploadProgress(
        previous => Math.min(previous + 10, 90)
      );

    }, 200);

    try {

      const result = await uploadImage(file);

      setUploadProgress(100);

      setPrediction(result);

      if (saveHistory) {

        try {

          await savePrediction(
            result,
            saveImage ? file : undefined
          );

          setHistorySaved(true);

          toast.success(
            'Prediction saved to your history'
          );

        } catch (error) {

          console.error(
            'Unable to save history:',
            error
          );

          toast.warning(
            'Analysis completed, but history could not be saved.'
          );

        }

      }

    } catch (error) {

      console.error('Upload failed:', error);

    } finally {

      clearInterval(progressInterval);

      setIsUploading(false);

      setUploadProgress(0);

    }

  };

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {

    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file || isUploading) {
      return;
    }

    if (!file.type.startsWith('image/')) {

      toast.error(
        'Please upload an image file'
      );

      return;

    }

    if (file.size > 10 * 1024 * 1024) {

      toast.error(
        'Please select an image smaller than 10 MB'
      );

      return;

    }

    setPreviewUrl(null);

    const reader = new FileReader();

    reader.onload = () => {

      setPreviewUrl(
        reader.result as string
      );

    };

    reader.readAsDataURL(file);

    void handleUpload(file);

  };

  return (

    <div className="py-8 px-4 md:px-8 max-w-5xl mx-auto">

      <h1 className="text-3xl font-bold mb-2">

        Skin Lesion Analysis

      </h1>

      <p className="text-muted-foreground mb-8">

        Upload a skin lesion image for AI-assisted analysis.

      </p>

      <div className="grid md:grid-cols-2 gap-8">

        {/* UPLOAD CARD */}

        <Card className="shadow-md">

          <CardHeader>

            <CardTitle>
              Upload Image
            </CardTitle>

          </CardHeader>

          <CardContent>

            <div className="mb-5 p-4 rounded-lg bg-muted space-y-3">

              <div className="flex items-center gap-2 font-medium text-sm">

                <ShieldCheck className="h-4 w-4 text-primary" />

                History Preferences

              </div>

              <label className="flex items-start gap-2 text-sm">

                <input
                  type="checkbox"
                  className="mt-1"
                  checked={saveHistory}
                  disabled={isUploading}
                  onChange={event => {

                    setSaveHistory(
                      event.target.checked
                    );

                    if (!event.target.checked) {
                      setSaveImage(false);
                    }

                  }}
                />

                Save this analysis to my prediction history

              </label>

              <label className="flex items-start gap-2 text-sm">

                <input
                  type="checkbox"
                  className="mt-1"
                  checked={saveImage}
                  disabled={
                    !saveHistory || isUploading
                  }
                  onChange={event =>
                    setSaveImage(
                      event.target.checked
                    )
                  }
                />

                Include a small image preview in my history

              </label>

              <p className="text-xs text-muted-foreground">

                Saved history stays in this browser.
                It is not encrypted and may be accessible
                to other people using this browser profile.
                Your uploaded image is sent to the analysis
                server regardless of these preferences.

              </p>

            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
              disabled={isUploading}
            />

            <button
              type="button"
              disabled={isUploading}
              onClick={() =>
                fileInputRef.current?.click()
              }
              className="w-full border-2 border-dashed rounded-lg p-6 text-center hover:bg-muted transition-colors disabled:opacity-60"
            >

              {previewUrl ? (

                <div className="flex flex-col items-center">

                  <img
                    src={previewUrl}
                    alt="Uploaded skin image"
                    className="max-h-48 object-contain mb-4 rounded-lg"
                  />

                  <p className="text-sm text-muted-foreground">

                    Click to upload another image

                  </p>

                </div>

              ) : (

                <div className="flex flex-col items-center py-6">

                  <Upload className="h-12 w-12 text-muted-foreground mb-3" />

                  <p className="font-medium">

                    Click to upload an image

                  </p>

                  <p className="text-sm text-muted-foreground mt-2">

                    JPG, PNG, JPEG — Maximum 10 MB

                  </p>

                </div>

              )}

            </button>

            {isUploading && (

              <div className="mt-4">

                <p className="text-sm text-muted-foreground mb-2">

                  Analyzing image...

                </p>

                <Progress value={uploadProgress} />

              </div>

            )}

          </CardContent>

        </Card>

        {/* ANALYSIS RESULT */}

        <Card className="shadow-md">

          <CardHeader>

            <CardTitle>

              Analysis Result

            </CardTitle>

          </CardHeader>

          <CardContent>

            {prediction ? (

              <div className="space-y-5">

                <div className="flex items-center gap-2">

                  <CheckCircle2 className="h-5 w-5 text-green-500" />

                  <p className="font-medium">

                    Analysis Complete

                  </p>

                </div>

                <div>

                  <p className="text-sm text-muted-foreground">

                    Model-predicted Condition

                  </p>

                  <h3 className="text-xl font-bold mt-1">

                    {prediction.condition}

                  </h3>

                </div>

                <div>

                  <p className="text-sm text-muted-foreground mb-2">

                    Model Confidence Score

                  </p>

                  <div className="flex items-center gap-3">

                    <Progress
                      value={
                        prediction.confidence * 100
                      }
                    />

                    <span className="font-semibold">

                      {Math.round(
                        prediction.confidence * 100
                      )}%

                    </span>

                  </div>

                  <p className="text-xs text-muted-foreground mt-2">

                    Model confidence is not a clinical
                    probability or severity assessment.

                  </p>

                </div>

                <div>

                  <p className="text-sm text-muted-foreground mb-1">

                    Description

                  </p>

                  <p className="text-sm">

                    {getConditionDescription(
                      prediction.condition
                    )}

                  </p>

                </div>

                <div className="p-3 rounded-lg bg-muted text-sm">

                  {historySaved
                    ? 'Saved to your prediction history.'
                    : 'This result has not been saved to your prediction history.'}

                </div>

              </div>

            ) : (

              <div className="flex flex-col items-center justify-center py-12 text-center">

                <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />

                <p className="text-muted-foreground">

                  {isUploading
                    ? 'Your image is being analyzed...'
                    : 'Upload an image to view your analysis results.'}

                </p>

              </div>

            )}

          </CardContent>

          {prediction?.gradcam_image && (

            <CardFooter className="flex flex-col items-start border-t pt-4">

              <p className="text-sm text-muted-foreground mb-2">

                Analysis Heatmap

              </p>

              <img
                src={prediction.gradcam_image}
                alt="Grad-CAM visualization"
                className="rounded-lg max-h-40 mx-auto"
              />

            </CardFooter>

          )}

        </Card>

      </div>

      <div className="mt-8 bg-primary/5 border border-primary/20 rounded-lg p-4">

        <h3 className="font-semibold mb-2">

          Important Medical Notice

        </h3>

        <p className="text-sm text-muted-foreground">

          SkinScan is an educational AI-assisted analysis
          tool and is not a substitute for professional
          medical diagnosis. Consult a qualified dermatologist
          if you have concerns about a skin lesion.

        </p>

      </div>

    </div>

  );

}
