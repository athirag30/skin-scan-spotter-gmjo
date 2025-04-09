
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  BarChart2,
  PieChart,
  LineChart 
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart as RechartsLineChart,
  Line
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { AnalyticsData } from '@/types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#9c27b0'];

const mockAnalyticsData: AnalyticsData = {
  conditionDistribution: [
    { condition: 'Melanoma', count: 30 },
    { condition: 'Melanocytic Nevus', count: 45 },
    { condition: 'Basal Cell Carcinoma', count: 20 },
    { condition: 'Actinic Keratosis', count: 15 },
    { condition: 'Benign Keratosis', count: 35 },
    { condition: 'Dermatofibroma', count: 25 },
    { condition: 'Vascular Lesion', count: 10 },
  ],
  confidenceScores: [
    { condition: 'Melanoma', score: 0.85 },
    { condition: 'Melanocytic Nevus', score: 0.78 },
    { condition: 'Basal Cell Carcinoma', score: 0.92 },
    { condition: 'Actinic Keratosis', score: 0.88 },
    { condition: 'Benign Keratosis', score: 0.75 },
    { condition: 'Dermatofibroma', score: 0.80 },
    { condition: 'Vascular Lesion', score: 0.90 },
  ],
  predictionTrends: [
    { date: '2024-01-01', count: 15 },
    { date: '2024-01-08', count: 22 },
    { date: '2024-01-15', count: 18 },
    { date: '2024-01-22', count: 25 },
    { date: '2024-01-29', count: 30 },
    { date: '2024-02-05', count: 28 },
    { date: '2024-02-12', count: 35 },
  ],
};

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('conditionDistribution');

  // Fixed useQuery implementation using proper object format
  const { data, isLoading, isError } = useQuery({
    queryKey: ['analyticsData'],
    queryFn: () => {
      return new Promise<AnalyticsData>((resolve) => {
        setTimeout(() => {
          resolve(mockAnalyticsData);
        }, 500);
      });
    }
  });

  if (isLoading) {
    return <div>Loading analytics data...</div>;
  }

  if (isError) {
    return <div>Error loading analytics data.</div>;
  }

  const renderConditionDistributionChart = () => {
    if (!data || !data.conditionDistribution) {
      return <div>No condition distribution data available.</div>;
    }

    return (
      <ResponsiveContainer width="100%" height={400}>
        <RechartsPieChart>
          <Pie
            data={data.conditionDistribution}
            dataKey="count"
            nameKey="condition"
            cx="50%"
            cy="50%"
            outerRadius={160}
            fill="#8884d8"
            label
          >
            {data.conditionDistribution.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Legend />
          <Tooltip />
        </RechartsPieChart>
      </ResponsiveContainer>
    );
  };

  const renderConfidenceScoresChart = () => {
    if (!data || !data.confidenceScores) {
      return <div>No confidence scores data available.</div>;
    }

    return (
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data.confidenceScores}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="condition" />
          <YAxis domain={[0, 1]} />
          <Tooltip />
          <Legend />
          <Bar dataKey="score" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderPredictionTrendsChart = () => {
    if (!data || !data.predictionTrends) {
      return <div>No prediction trends data available.</div>;
    }

    return (
      <ResponsiveContainer width="100%" height={400}>
        <RechartsLineChart data={data.predictionTrends}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
        </RechartsLineChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="medical-container py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Analytics Dashboard</CardTitle>
          <CardDescription>
            Explore trends and insights from your skin lesion analysis data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="conditionDistribution">
                <PieChart className="mr-2 h-4 w-4" />
                Condition Distribution
              </TabsTrigger>
              <TabsTrigger value="confidenceScores">
                <BarChart2 className="mr-2 h-4 w-4" />
                Confidence Scores
              </TabsTrigger>
              <TabsTrigger value="predictionTrends">
                <LineChart className="mr-2 h-4 w-4" />
                Prediction Trends
              </TabsTrigger>
            </TabsList>
            <Separator className="my-4" />
            <TabsContent value="conditionDistribution" className="outline-none">
              <h3 className="text-lg font-semibold mb-2">Condition Distribution</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Distribution of diagnosed conditions in your analyzed images.
              </p>
              {renderConditionDistributionChart()}
            </TabsContent>
            <TabsContent value="confidenceScores" className="outline-none">
              <h3 className="text-lg font-semibold mb-2">Confidence Scores</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Average confidence scores for each diagnosed condition.
              </p>
              {renderConfidenceScoresChart()}
            </TabsContent>
            <TabsContent value="predictionTrends" className="outline-none">
              <h3 className="text-lg font-semibold mb-2">Prediction Trends</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Trends in predictions over the past few weeks.
              </p>
              {renderPredictionTrendsChart()}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
