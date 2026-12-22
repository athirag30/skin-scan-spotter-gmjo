
import { useState, useEffect } from 'react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import {
  Scan,
  Activity,
  Layers,
  CalendarDays,
  History,
  Trash2,
  Loader2,
  ImageOff,
  RefreshCw,
  ListFilter
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';

import {
  fetchPredictionHistory,
  clearAllPredictions,
  deletePrediction
} from '@/lib/api';

import { formatDate } from '@/lib/helpers';

import type {
  SkinLesionPrediction
} from '@/types';

import { toast } from 'sonner';

export default function Dashboard() {

  const [predictions, setPredictions] =
    useState<SkinLesionPrediction[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [error, setError] =
    useState('');

  const [deleteTarget, setDeleteTarget] =
    useState<string | null>(null);

  const [selectedCondition, setSelectedCondition] =
    useState('all');

  const [searchQuery, setSearchQuery] =
    useState('');

  const [confidenceRange, setConfidenceRange] =
    useState<number[]>([0, 100]);

  const loadPredictions = async () => {

    setIsLoading(true);

    setError('');

    try {

      const history =
        await fetchPredictionHistory();

      setPredictions(history);

    } catch {

      setError(
        'Unable to load prediction history.'
      );

    } finally {

      setIsLoading(false);

    }

  };

  useEffect(() => {

    void loadPredictions();

  }, []);

  // ========================================
  // STATISTICS
  // ========================================

  const totalScans = predictions.length;

  const averageConfidence = totalScans
    ? (
        predictions.reduce(
          (sum, prediction) =>
            sum + prediction.confidence,
          0
        ) / totalScans * 100
      ).toFixed(1) + '%'
    : '—';

  const uniqueConditions = Array.from(

    new Set(
      predictions.map(
        prediction => prediction.condition
      )
    )

  );

  const today = new Date().toDateString();

  const scansToday = predictions.filter(
    prediction =>
      new Date(
        prediction.timestamp
      ).toDateString() === today
  ).length;

  const stats = [

    {
      label: 'Total Scans',
      value: totalScans,
      icon: Scan
    },

    {
      label: 'Average Confidence',
      value: averageConfidence,
      icon: Activity
    },

    {
      label: 'Predicted Categories',
      value: uniqueConditions.length,
      icon: Layers
    },

    {
      label: 'Scans Today',
      value: scansToday,
      icon: CalendarDays
    }

  ];

  // ========================================
  // ACTIVITY CHART
  // ========================================

  const activityData = Array.from(
    { length: 7 },

    (_, index) => {

      const date = new Date();

      date.setDate(
        date.getDate() - (6 - index)
      );

      return {

        day: date.toLocaleDateString(
          'en-IN',
          {
            day: 'numeric',
            month: 'short'
          }
        ),

        scans: predictions.filter(
          prediction =>
            new Date(
              prediction.timestamp
            ).toDateString() ===
            date.toDateString()
        ).length

      };

    }
  );

  // ========================================
  // FILTERS
  // ========================================

  const filteredPredictions =
    predictions.filter(prediction => {

      const conditionMatches =
        selectedCondition === 'all' ||
        prediction.condition === selectedCondition;

      const searchMatches =
        prediction.condition
          .toLowerCase()
          .includes(
            searchQuery.trim().toLowerCase()
          );

      const confidence =
        prediction.confidence * 100;

      const confidenceMatches =
        confidence >= confidenceRange[0] &&
        confidence <= confidenceRange[1];

      return (
        conditionMatches &&
        searchMatches &&
        confidenceMatches
      );

    });

  // ========================================
  // DELETE HISTORY
  // ========================================

  const handleDelete = async () => {

    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);

    try {

      if (deleteTarget === 'all') {

        await clearAllPredictions();

        setPredictions([]);

      } else {

        await deletePrediction(deleteTarget);

        setPredictions(previous =>
          previous.filter(
            prediction =>
              prediction.id !== deleteTarget
          )
        );

      }

      setDeleteTarget(null);

    } catch {

      toast.error(
        'Unable to delete prediction history.'
      );

    } finally {

      setIsDeleting(false);

    }

  };

  // ========================================
  // PAGE UI
  // ========================================

  return (

    <div className="py-8 px-4 md:px-8 max-w-7xl mx-auto">

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

        <div>

          <h1 className="text-3xl font-bold mb-2">

            SkinScan Dashboard

          </h1>

          <p className="text-muted-foreground">

            Monitor and manage your saved skin lesion analyses.

          </p>

        </div>

        <div className="flex gap-2">

          <Button
            variant="outline"
            onClick={loadPredictions}
            disabled={isLoading || isDeleting}
          >

            <RefreshCw className="h-4 w-4 mr-2" />

            Refresh

          </Button>

          <Button
            variant="destructive"
            onClick={() => setDeleteTarget('all')}
            disabled={
              !totalScans ||
              isLoading ||
              isDeleting
            }
          >

            <Trash2 className="h-4 w-4 mr-2" />

            Clear History

          </Button>

        </div>

      </div>

      {isLoading ? (

        <div className="flex justify-center items-center py-20 gap-3">

          <Loader2 className="h-8 w-8 animate-spin text-primary" />

          Loading dashboard...

        </div>

      ) : error ? (

        <Card>

          <CardContent className="p-8 text-center">

            <p role="alert" className="text-destructive mb-4">

              {error}

            </p>

            <Button onClick={loadPredictions}>

              Try Again

            </Button>

          </CardContent>

        </Card>

      ) : (

        <>

          {/* SUMMARY CARDS */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

            {stats.map(stat => (

              <Card key={stat.label}>

                <CardContent className="p-5">

                  <div className="flex items-center justify-between gap-2 mb-4">

                    <p className="text-sm text-muted-foreground">

                      {stat.label}

                    </p>

                    <stat.icon className="h-5 w-5 text-primary shrink-0" />

                  </div>

                  <p className="text-3xl font-bold">

                    {stat.value}

                  </p>

                </CardContent>

              </Card>

            ))}

          </div>

          {/* ACTIVITY CHART */}

          <Card className="mb-8">

            <CardHeader>

              <CardTitle>

                Scan Activity

              </CardTitle>

              <p className="text-sm text-muted-foreground">

                Saved analyses over the last seven days

              </p>

            </CardHeader>

            <CardContent>

              <ResponsiveContainer
                width="100%"
                height={260}
              >

                <BarChart data={activityData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    opacity={0.3}
                  />

                  <XAxis dataKey="day" />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, 'auto']}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="scans"
                    name="Saved Scans"
                    fill="#0891b2"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </CardContent>

          </Card>

          {/* FILTERS */}

          <Card className="mb-6">

            <CardHeader>

              <CardTitle className="text-lg flex items-center gap-2">

                <ListFilter className="h-5 w-5" />

                Filter Predictions

              </CardTitle>

            </CardHeader>

            <CardContent>

              <div className="grid md:grid-cols-3 gap-5">

                <div>

                  <label className="text-sm font-medium block mb-2">

                    Search

                  </label>

                  <Input
                    placeholder="Search condition..."
                    value={searchQuery}
                    onChange={event =>
                      setSearchQuery(
                        event.target.value
                      )
                    }
                  />

                </div>

                <div>

                  <label className="text-sm font-medium block mb-2">

                    Condition

                  </label>

                  <Select
                    value={selectedCondition}
                    onValueChange={setSelectedCondition}
                  >

                    <SelectTrigger>

                      <SelectValue />

                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem value="all">

                        All Conditions

                      </SelectItem>

                      {uniqueConditions.map(condition => (

                        <SelectItem
                          key={condition}
                          value={condition}
                        >

                          {condition}

                        </SelectItem>

                      ))}

                    </SelectContent>

                  </Select>

                </div>

                <div>

                  <label className="text-sm font-medium block mb-3">

                    Confidence: {confidenceRange[0]}% – {confidenceRange[1]}%

                  </label>

                  <Slider
                    min={0}
                    max={100}
                    step={1}
                    value={confidenceRange}
                    onValueChange={setConfidenceRange}
                    className="py-3"
                  />

                </div>

              </div>

              <Button
                variant="ghost"
                size="sm"
                className="mt-4"
                onClick={() => {

                  setSearchQuery('');

                  setSelectedCondition('all');

                  setConfidenceRange([0, 100]);

                }}
              >

                Reset Filters

              </Button>

            </CardContent>

          </Card>

          {/* PREDICTION HISTORY */}

          <div className="flex items-center justify-between mb-4">

            <h2 className="text-xl font-semibold">

              Prediction History

            </h2>

            <p className="text-sm text-muted-foreground">

              {filteredPredictions.length} results

            </p>

          </div>

          {filteredPredictions.length > 0 ? (

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {filteredPredictions.map(prediction => (

                <Card
                  key={prediction.id}
                  className="overflow-hidden"
                >

                  <div className="aspect-video bg-muted flex items-center justify-center">

                    {prediction.image_url ? (

                      <img
                        src={prediction.image_url}
                        alt="Saved skin lesion preview"
                        className="w-full h-full object-contain"
                      />

                    ) : (

                      <div className="text-center text-muted-foreground">

                        <ImageOff className="h-10 w-10 mx-auto mb-2" />

                        <p className="text-xs">

                          No image saved

                        </p>

                      </div>

                    )}

                  </div>

                  <CardContent className="p-4">

                    <div className="flex justify-between items-start gap-3">

                      <div>

                        <p className="text-xs text-muted-foreground">

                          Model Prediction

                        </p>

                        <h3 className="font-semibold mt-1">

                          {prediction.condition}

                        </h3>

                        <p className="text-xs text-muted-foreground mt-1">

                          {formatDate(prediction.timestamp)}

                        </p>

                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isDeleting}
                        aria-label="Delete prediction"
                        onClick={() =>
                          setDeleteTarget(prediction.id)
                        }
                      >

                        <Trash2 className="h-4 w-4 text-destructive" />

                      </Button>

                    </div>

                    <div className="mt-5">

                      <div className="flex justify-between text-sm mb-2">

                        <span className="text-muted-foreground">

                          Confidence

                        </span>

                        <span className="font-semibold">

                          {Math.round(
                            prediction.confidence * 100
                          )}%

                        </span>

                      </div>

                      <div className="h-2 bg-muted rounded-full overflow-hidden">

                        <div
                          className="h-full bg-primary rounded-full"
                          style={{
                            width:
                              `${prediction.confidence * 100}%`
                          }}
                        />

                      </div>

                    </div>

                  </CardContent>

                </Card>

              ))}

            </div>

          ) : (

            <Card>

              <CardContent className="py-14 text-center">

                <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />

                <h3 className="text-lg font-semibold">

                  {totalScans
                    ? 'No matching predictions'
                    : 'No saved predictions yet'}

                </h3>

                <p className="text-sm text-muted-foreground mt-2">

                  {totalScans
                    ? 'Try adjusting your filters.'
                    : 'Upload an image and enable prediction history to get started.'}

                </p>

              </CardContent>

            </Card>

          )}

          <div className="mt-8 p-4 bg-muted rounded-lg text-sm text-muted-foreground">

            Prediction history is stored locally in this
            browser. It is not synchronized across devices.
            Model predictions and confidence scores are not
            medical diagnoses or clinical risk assessments.

          </div>

        </>

      )}

      {/* DELETE CONFIRMATION */}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={open => {

          if (!open && !isDeleting) {
            setDeleteTarget(null);
          }

        }}
      >

        <AlertDialogContent>

          <AlertDialogHeader>

            <AlertDialogTitle>

              {deleteTarget === 'all'
                ? 'Clear All Prediction History?'
                : 'Delete This Prediction?'}

            </AlertDialogTitle>

            <AlertDialogDescription>

              This will permanently remove the selected
              locally saved records and their saved image
              previews from this browser. It cannot be undone.

            </AlertDialogDescription>

          </AlertDialogHeader>

          <AlertDialogFooter>

            <AlertDialogCancel disabled={isDeleting}>

              Cancel

            </AlertDialogCancel>

            <AlertDialogAction
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
              onClick={event => {

                event.preventDefault();

                void handleDelete();

              }}
            >

              {isDeleting
                ? 'Deleting...'
                : 'Confirm Delete'}

            </AlertDialogAction>

          </AlertDialogFooter>

        </AlertDialogContent>

      </AlertDialog>

    </div>

  );

}
