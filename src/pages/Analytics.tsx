
import { useState, useEffect } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

import { Button } from '@/components/ui/button';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';

import {
  BarChart2,
  PieChart,
  LineChart,
  Loader2,
  RefreshCw,
  ChartNoAxesCombined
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

import {
  fetchAnalyticsData
} from '@/lib/api';

import type {
  AnalyticsData
} from '@/types';

const COLORS = [

  '#0891b2',
  '#14b8a6',
  '#6366f1',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#64748b'

];

export default function Analytics() {

  const [data, setData] =
    useState<AnalyticsData | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const loadAnalytics = async () => {

    setIsLoading(true);

    setError('');

    try {

      const analytics =
        await fetchAnalyticsData();

      setData(analytics);

    } catch {

      setError(
        'Unable to load analytics data.'
      );

    } finally {

      setIsLoading(false);

    }

  };

  useEffect(() => {

    void loadAnalytics();

  }, []);

  const totalScans =
    data?.conditionDistribution.reduce(
      (sum, condition) =>
        sum + condition.count,
      0
    ) || 0;

  const confidenceData =
    data?.confidenceScores.map(item => ({

      condition: item.condition,

      score: Number(
        (item.score * 100).toFixed(1)
      )

    })) || [];

  return (

    <div className="py-8 px-4 md:px-8 max-w-7xl mx-auto">

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>

          <h1 className="text-3xl font-bold mb-2">

            Analytics Dashboard

          </h1>

          <p className="text-muted-foreground">

            Explore insights from your saved skin lesion analyses.

          </p>

        </div>

        <Button
          variant="outline"
          onClick={loadAnalytics}
          disabled={isLoading}
        >

          <RefreshCw className="h-4 w-4 mr-2" />

          Refresh

        </Button>

      </div>

      {isLoading ? (

        <div className="flex justify-center items-center py-20 gap-3">

          <Loader2 className="h-8 w-8 animate-spin text-primary" />

          Loading analytics...

        </div>

      ) : error ? (

        <Card>

          <CardContent className="p-10 text-center">

            <p role="alert" className="text-destructive mb-4">

              {error}

            </p>

            <Button onClick={loadAnalytics}>

              Try Again

            </Button>

          </CardContent>

        </Card>

      ) : !data || totalScans === 0 ? (

        <Card>

          <CardContent className="py-20 text-center">

            <ChartNoAxesCombined className="h-14 w-14 text-muted-foreground mx-auto mb-4" />

            <h2 className="text-xl font-semibold mb-2">

              No Analytics Data Yet

            </h2>

            <p className="text-muted-foreground max-w-md mx-auto">

              Upload a skin image and enable prediction
              history. Your saved results will automatically
              appear in these analytics.

            </p>

          </CardContent>

        </Card>

      ) : (

        <>

          {/* SUMMARY */}

          <div className="grid grid-cols-2 gap-4 mb-6">

            <Card>

              <CardContent className="p-5">

                <p className="text-sm text-muted-foreground">

                  Total Saved Analyses

                </p>

                <p className="text-3xl font-bold mt-2">

                  {totalScans}

                </p>

              </CardContent>

            </Card>

            <Card>

              <CardContent className="p-5">

                <p className="text-sm text-muted-foreground">

                  Predicted Categories

                </p>

                <p className="text-3xl font-bold mt-2">

                  {data.conditionDistribution.length}

                </p>

              </CardContent>

            </Card>

          </div>

          {/* CHARTS */}

          <Card>

            <CardHeader>

              <CardTitle>

                Analysis Insights

              </CardTitle>

              <CardDescription>

                Statistics calculated from actual saved predictions.

              </CardDescription>

            </CardHeader>

            <CardContent>

              <Tabs defaultValue="distribution">

                <TabsList className="grid grid-cols-3 w-full h-auto mb-6">

                  <TabsTrigger
                    value="distribution"
                    className="whitespace-normal py-3"
                  >

                    <PieChart className="mr-2 h-4 w-4 shrink-0" />

                    Distribution

                  </TabsTrigger>

                  <TabsTrigger
                    value="confidence"
                    className="whitespace-normal py-3"
                  >

                    <BarChart2 className="mr-2 h-4 w-4 shrink-0" />

                    Confidence

                  </TabsTrigger>

                  <TabsTrigger
                    value="trends"
                    className="whitespace-normal py-3"
                  >

                    <LineChart className="mr-2 h-4 w-4 shrink-0" />

                    Trends

                  </TabsTrigger>

                </TabsList>

                {/* DISTRIBUTION */}

                <TabsContent value="distribution">

                  <h3 className="font-semibold text-lg mb-2">

                    Condition Distribution

                  </h3>

                  <p className="text-sm text-muted-foreground mb-6">

                    Number of saved predictions in each lesion category.

                  </p>

                  <ResponsiveContainer
                    width="100%"
                    height={380}
                  >

                    <RechartsPieChart>

                      <Pie
                        data={data.conditionDistribution}
                        dataKey="count"
                        nameKey="condition"
                        cx="50%"
                        cy="45%"
                        innerRadius="35%"
                        outerRadius="65%"
                        paddingAngle={2}
                      >

                        {data.conditionDistribution.map(
                          (item, index) => (

                            <Cell
                              key={item.condition}
                              fill={
                                COLORS[index % COLORS.length]
                              }
                            />

                          )
                        )}

                      </Pie>

                      <Tooltip />

                      <Legend />

                    </RechartsPieChart>

                  </ResponsiveContainer>

                </TabsContent>

                {/* CONFIDENCE */}

                <TabsContent value="confidence">

                  <h3 className="font-semibold text-lg mb-2">

                    Average Model Confidence

                  </h3>

                  <p className="text-sm text-muted-foreground mb-6">

                    Mean model confidence for each predicted category.
                    These scores do not measure diagnostic accuracy.

                  </p>

                  <ResponsiveContainer
                    width="100%"
                    height={Math.max(
                      280,
                      confidenceData.length * 60
                    )}
                  >

                    <BarChart
                      data={confidenceData}
                      layout="vertical"
                      margin={{
                        left: 10,
                        right: 20
                      }}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        opacity={0.3}
                      />

                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={value =>
                          `${value}%`
                        }
                      />

                      <YAxis
                        type="category"
                        dataKey="condition"
                        width={130}
                        tick={{ fontSize: 11 }}
                      />

                      <Tooltip
                        formatter={value =>
                          `${value}%`
                        }
                      />

                      <Bar
                        dataKey="score"
                        name="Average Confidence"
                        fill="#0891b2"
                        radius={[0, 5, 5, 0]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </TabsContent>

                {/* TRENDS */}

                <TabsContent value="trends">

                  <h3 className="font-semibold text-lg mb-2">

                    Prediction Trends

                  </h3>

                  <p className="text-sm text-muted-foreground mb-6">

                    Number of saved analyses over the last seven days.

                  </p>

                  <ResponsiveContainer
                    width="100%"
                    height={340}
                  >

                    <RechartsLineChart
                      data={data.predictionTrends}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        opacity={0.3}
                      />

                      <XAxis
                        dataKey="date"
                        tickFormatter={value =>
                          String(value).slice(5)
                        }
                      />

                      <YAxis
                        allowDecimals={false}
                        domain={[0, 'auto']}
                      />

                      <Tooltip />

                      <Legend />

                      <Line
                        type="linear"
                        dataKey="count"
                        name="Saved Scans"
                        stroke="#0891b2"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />

                    </RechartsLineChart>

                  </ResponsiveContainer>

                </TabsContent>

              </Tabs>

            </CardContent>

          </Card>

          <div className="mt-6 p-4 rounded-lg bg-muted text-sm text-muted-foreground">

            These analytics summarize your locally saved
            AI predictions. They do not represent confirmed
            medical diagnoses, disease prevalence or the
            clinical accuracy of the model.

          </div>

        </>

      )}

    </div>

  );

}
