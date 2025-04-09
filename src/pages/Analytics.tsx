
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, PieChart, LineChart } from 'recharts';
import { 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Cell, 
  Pie, 
  Legend, 
  Line 
} from 'recharts';
import { ChartIcon, PieIcon, BarChart2, LineChart as LineChartIcon, Loader2 } from 'lucide-react';
import { fetchAnalyticsData } from '@/lib/api';
import { AnalyticsData } from '@/types';

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];
  
  useEffect(() => {
    loadAnalyticsData();
  }, []);
  
  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      const analyticsData = await fetchAnalyticsData();
      setData(analyticsData);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Custom tooltip for the pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 shadow-md rounded border border-gray-200 dark:border-gray-700">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-medical-blue">Count: {payload[0].value}</p>
          <p className="text-gray-500 dark:text-gray-400">
            {Math.round(payload[0].percent * 100)}% of total
          </p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="py-8 px-4 md:px-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Analytics Dashboard</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Visualize and track your skin lesion analysis data and trends
      </p>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-medical-blue" />
          <span className="ml-3 text-lg text-gray-700 dark:text-gray-300">Loading analytics data...</span>
        </div>
      ) : data ? (
        <Tabs defaultValue="distribution" className="space-y-8">
          <TabsList className="grid grid-cols-3 max-w-md">
            <TabsTrigger value="distribution" className="flex items-center">
              <PieIcon className="mr-2 h-4 w-4" />
              Distribution
            </TabsTrigger>
            <TabsTrigger value="confidence" className="flex items-center">
              <BarChart2 className="mr-2 h-4 w-4" />
              Confidence
            </TabsTrigger>
            <TabsTrigger value="trends" className="flex items-center">
              <LineChartIcon className="mr-2 h-4 w-4" />
              Trends
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="distribution" className="animate-fade-in">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ChartIcon className="mr-2 h-5 w-5 text-medical-blue" />
                  Skin Condition Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[400px] mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.conditionDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={150}
                        fill="#8884d8"
                        dataKey="count"
                        nameKey="condition"
                        label={({ condition, percent }) => `${condition}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {data.conditionDistribution.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[index % COLORS.length]} 
                          />
                        ))}
                      </Pie>
                      <Legend />
                      <RechartsTooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
                  Breakdown of predicted skin conditions based on historical analysis
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="confidence" className="animate-fade-in">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart2 className="mr-2 h-5 w-5 text-medical-blue" />
                  Confidence Score by Condition
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[400px] mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.confidenceScores}
                      margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom: 90,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="condition" 
                        angle={-45} 
                        textAnchor="end" 
                        height={80} 
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis 
                        domain={[0, 1]} 
                        tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                      />
                      <RechartsTooltip 
                        formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Confidence']}
                      />
                      <Bar dataKey="score" fill="#0EA5E9">
                        {data.confidenceScores.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[index % COLORS.length]} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
                  Average AI confidence score by predicted skin condition
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="trends" className="animate-fade-in">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <LineChartIcon className="mr-2 h-5 w-5 text-medical-blue" />
                  Prediction Trends (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[400px] mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={data.predictionTrends}
                      margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom: 20,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        }}
                      />
                      <YAxis />
                      <RechartsTooltip 
                        formatter={(value: number) => [`${value}`, 'Predictions']}
                        labelFormatter={(label) => {
                          const date = new Date(label);
                          return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#0EA5E9"
                        strokeWidth={2}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
                  Number of skin lesion analyses performed daily over the past week
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-8 text-center">
          <div className="flex flex-col items-center">
            <ChartIcon className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">
              No analytics data available
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              Upload and analyze skin lesion images to start generating analytics data
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
