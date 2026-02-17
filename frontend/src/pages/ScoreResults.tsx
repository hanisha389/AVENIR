import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, MapPin, Loader2, Building2, GraduationCap, Bus, ShoppingCart, UtensilsCrossed, TrainFront, User, Heart, Briefcase, Home, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/components/AppLayout';
import { getAreaScore } from '@/services/api';

interface ScoreData {
  area_id: number;
  area_name: string;
  final_score: number;
  category_scores: {
    transport: number;
    healthcare: number;
    education: number;
    lifestyle: number;
    grocery: number;
  };
  weights_used: {
    transport: number;
    healthcare: number;
    education: number;
    lifestyle: number;
    grocery: number;
  };
  infrastructure: {
    hospitals: number;
    schools: number;
    bus_stops: number;
    metro_stations: number;
    supermarkets: number;
    restaurants: number;
  };
  profile_context: {
    marital_status: string;
    has_parents: boolean;
    employment_status: string;
    adjustments: string[];
  } | null;
}

const COLORS = ['#f97316', '#3b82f6', '#a855f7', '#22c55e', '#eab308'];

const categoryIcons: Record<string, React.ReactNode> = {
  transport: <Bus className="h-4 w-4" />,
  healthcare: <Building2 className="h-4 w-4" />,
  education: <GraduationCap className="h-4 w-4" />,
  lifestyle: <UtensilsCrossed className="h-4 w-4" />,
  grocery: <ShoppingCart className="h-4 w-4" />,
};

const infraLabels: Record<string, { label: string; icon: React.ReactNode }> = {
  hospitals: { label: 'Hospitals & Clinics', icon: <Building2 className="h-4 w-4 text-red-500" /> },
  schools: { label: 'Schools', icon: <GraduationCap className="h-4 w-4 text-purple-500" /> },
  bus_stops: { label: 'Bus Stops', icon: <Bus className="h-4 w-4 text-blue-500" /> },
  metro_stations: { label: 'Metro Stations', icon: <TrainFront className="h-4 w-4 text-blue-600" /> },
  supermarkets: { label: 'Supermarkets', icon: <ShoppingCart className="h-4 w-4 text-green-500" /> },
  restaurants: { label: 'Restaurants & Cafes', icon: <UtensilsCrossed className="h-4 w-4 text-yellow-500" /> },
};

const ScoreResults = () => {
  const { areaId } = useParams<{ areaId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<ScoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!areaId) return;
    setLoading(true);
    getAreaScore(Number(areaId))
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || 'Failed to load score'))
      .finally(() => setLoading(false));
  }, [areaId]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
          <div className="text-center space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Fetching infrastructure data & computing score...</p>
            <p className="text-xs text-muted-foreground">This may take a moment (fetching from OpenStreetMap)</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
          <div className="text-center space-y-4">
            <p className="text-destructive font-medium">{error || 'Failed to load score'}</p>
            <Button variant="outline" onClick={() => navigate('/map')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Map
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const chartData = Object.entries(data.category_scores).map(([key, val]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    score: val,
  }));

  const weightData = Object.entries(data.weights_used).map(([key, val], i) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: Math.round(val * 100),
    color: COLORS[i % COLORS.length],
  }));

  const scoreColor = data.final_score >= 75 ? 'text-green-500' : data.final_score >= 50 ? 'text-yellow-500' : 'text-red-500';

  return (
    <AppLayout>
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
        {/* Back button & header */}
        <div className="flex items-center gap-4 animate-slide-up">
          <Button variant="ghost" size="sm" onClick={() => navigate('/map')}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary" /> {data.area_name}
            </h1>
            <p className="text-muted-foreground text-sm">Lifestyle Score Analysis</p>
          </div>
        </div>

        {/* Final Score Hero */}
        <div className="bg-card rounded-xl border border-border p-8 shadow-card text-center animate-slide-up">
          <p className="text-sm text-muted-foreground mb-2">Overall Lifestyle Score</p>
          <div className="flex items-baseline justify-center gap-2">
            <span className={`text-7xl font-extrabold ${scoreColor}`}>{Math.round(data.final_score)}</span>
            <span className="text-2xl text-muted-foreground">/100</span>
          </div>
          <Progress value={data.final_score} className="h-3 mt-4 max-w-md mx-auto" />
          <p className="text-muted-foreground text-sm mt-3">
            {data.final_score >= 75
              ? 'Excellent area for your lifestyle!'
              : data.final_score >= 50
              ? 'Good area with room for improvement.'
              : 'This area may not fully match your preferences.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Scores Chart */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-card animate-slide-up">
            <h2 className="font-semibold mb-4">Category Scores</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="hsl(31,100%,71%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Score breakdown list */}
            <div className="mt-4 space-y-2">
              {Object.entries(data.category_scores).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    {categoryIcons[key]}
                    <span className="capitalize text-muted-foreground">{key}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={val} className="w-24 h-2" />
                    <span className="text-sm font-semibold w-10 text-right">{Math.round(val)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weights Pie Chart */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-card animate-slide-up">
            <h2 className="font-semibold mb-4">Weight Distribution</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={weightData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}%`}>
                    {weightData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => `${val}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {weightData.map((w) => (
                <div key={w.name} className="flex items-center gap-2 text-sm">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: w.color }} />
                  <span className="text-muted-foreground">{w.name}</span>
                  <span className="font-medium ml-auto">{w.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Infrastructure Data */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-card animate-slide-up">
          <h2 className="font-semibold mb-4">Infrastructure Found</h2>
          <p className="text-sm text-muted-foreground mb-4">Real data fetched from OpenStreetMap within the area radius</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(data.infrastructure).map(([key, count]) => {
              const info = infraLabels[key];
              return (
                <div key={key} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                  {info?.icon}
                  <div>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground">{info?.label || key}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Profile Context – how user input is considered */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-card animate-slide-up">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" /> How Your Profile Influences Scores
          </h2>
          {data.profile_context ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                  <Heart className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Marital Status</p>
                    <p className="font-medium capitalize">{data.profile_context.marital_status}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                  <Home className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">With Parents</p>
                    <p className="font-medium">{data.profile_context.has_parents ? 'Yes' : 'No'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Employment</p>
                    <p className="font-medium capitalize">{data.profile_context.employment_status}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Weight Adjustments Applied:</p>
                {data.profile_context.adjustments.map((adj, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary mt-0.5">→</span>
                    <span>{adj}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <User className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Using default weights. <button className="text-primary underline" onClick={() => navigate('/profile-setup')}>Set up your profile</button> to get personalized scores.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ScoreResults;
