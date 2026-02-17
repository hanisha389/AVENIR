import { Home, UtensilsCrossed, TrendingUp, AlertTriangle } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import ScoreCard from '@/components/ScoreCard';

const marketData = [
  { area: 'Jubilee Hills', avgRent: '₹45,000', restaurantIndex: 'Premium', growth: '+15%' },
  { area: 'Banjara Hills', avgRent: '₹42,000', restaurantIndex: 'Premium', growth: '+13%' },
  { area: 'HITEC City', avgRent: '₹32,000', restaurantIndex: 'Mid-High', growth: '+18%' },
  { area: 'Madhapur', avgRent: '₹28,000', restaurantIndex: 'Mid-Range', growth: '+14%' },
  { area: 'Gachibowli', avgRent: '₹25,000', restaurantIndex: 'Mid-Range', growth: '+16%' },
  { area: 'Kondapur', avgRent: '₹22,000', restaurantIndex: 'Affordable', growth: '+11%' },
];

const MarketInsights = () => (
  <AppLayout>
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="animate-slide-up">
        <h1 className="text-2xl md:text-3xl font-bold">Market Insights</h1>
        <p className="text-muted-foreground mt-1">Housing & restaurant data overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up">
        <ScoreCard title="Avg. Rent Range" value="₹22K–₹45K" subtitle="Across all areas" icon={<Home className="h-5 w-5" />} />
        <ScoreCard title="Restaurant Index" value="Mid-High" subtitle="Average price tier" icon={<UtensilsCrossed className="h-5 w-5" />} accent />
        <ScoreCard title="Growth Potential" value="+14.5%" subtitle="Avg. YoY growth" icon={<TrendingUp className="h-5 w-5" />} />
      </div>

      {/* Area cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up">
        {marketData.map((m) => (
          <div key={m.area} className="bg-card rounded-xl border border-border p-5 shadow-card hover:shadow-card-hover transition-shadow">
            <h3 className="font-semibold text-lg mb-3">{m.area}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. Rent</span>
                <span className="font-medium">{m.avgRent}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Restaurant Tier</span>
                <span className="font-medium">{m.restaurantIndex}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Growth</span>
                <span className="font-semibold text-primary">{m.growth}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-accent/50 rounded-xl border border-border p-4 animate-slide-up">
        <AlertTriangle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium">Demo Data Notice</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Data shown is demo data for illustration purposes. Actual data will be sourced from the backend API when available.
          </p>
        </div>
      </div>
    </div>
  </AppLayout>
);

export default MarketInsights;
