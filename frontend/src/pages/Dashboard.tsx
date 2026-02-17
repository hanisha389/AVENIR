import { MapPin, TrendingUp, User, Sparkles, Clock } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import ScoreCard from '@/components/ScoreCard';
import { recentAreas } from '@/data/mockData';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('avenir_user') || '{"name":"Guest"}');

  return (
    <AppLayout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Welcome */}
        <div className="animate-slide-up">
          <h1 className="text-2xl md:text-3xl font-bold">
            Welcome back, <span className="text-primary">{user.name}</span> 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here's your lifestyle exploration summary</p>
        </div>

        {/* Profile completion */}
        <div className="bg-card rounded-xl border border-border p-5 shadow-card animate-slide-up">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Profile Completion</span>
            <span className="text-sm text-primary font-semibold">72%</span>
          </div>
          <Progress value={72} className="h-2" />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
          <ScoreCard title="Last Searched" value="Jubilee Hills" subtitle="Feb 15, 2026" icon={<MapPin className="h-5 w-5" />} />
          <ScoreCard title="Highest Score" value="93/100" subtitle="Jubilee Hills" icon={<TrendingUp className="h-5 w-5" />} accent />
          <ScoreCard title="Profile Type" value="Professional" subtitle="Working in IT sector" icon={<User className="h-5 w-5" />} />
          <ScoreCard title="Growth Insight" value="+12%" subtitle="Avg. area growth YoY" icon={<Sparkles className="h-5 w-5" />} />
        </div>

        {/* Recent areas */}
        <div className="bg-card rounded-xl border border-border shadow-card animate-slide-up">
          <div className="p-5 border-b border-border flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold">Recent Areas</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Area</TableHead>
                <TableHead>Final Score</TableHead>
                <TableHead>Date Viewed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentAreas.map((r) => (
                <TableRow key={r.area}>
                  <TableCell className="font-medium">{r.area}</TableCell>
                  <TableCell>
                    <span className={`font-semibold ${r.finalScore >= 90 ? 'text-primary' : ''}`}>
                      {r.finalScore}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{r.dateViewed}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
