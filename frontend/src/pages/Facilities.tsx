import { Building2, GraduationCap, Bus, ShoppingCart, UtensilsCrossed, TrainFront } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import AppLayout from '@/components/AppLayout';
import ScoreCard from '@/components/ScoreCard';
import { facilityCounts, areas } from '@/data/mockData';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const totals = {
  hospitals: areas.reduce((s, a) => s + a.facilities.filter((f) => f.type === 'hospital').length, 0),
  schools: areas.reduce((s, a) => s + a.facilities.filter((f) => f.type === 'school').length, 0),
  transport: areas.reduce((s, a) => s + a.facilities.filter((f) => f.type === 'transport').length, 0),
  grocery: areas.reduce((s, a) => s + a.facilities.filter((f) => f.type === 'grocery').length, 0),
  restaurants: areas.reduce((s, a) => s + a.facilities.filter((f) => f.type === 'restaurant').length, 0),
};

const Facilities = () => (
  <AppLayout>
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="animate-slide-up">
        <h1 className="text-2xl md:text-3xl font-bold">Facilities Overview</h1>
        <p className="text-muted-foreground mt-1">Infrastructure data across Hyderabad areas</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 animate-slide-up">
        <ScoreCard title="Hospitals" value={totals.hospitals} icon={<Building2 className="h-5 w-5" />} />
        <ScoreCard title="Schools" value={totals.schools} icon={<GraduationCap className="h-5 w-5" />} />
        <ScoreCard title="Transport" value={totals.transport} icon={<Bus className="h-5 w-5" />} />
        <ScoreCard title="Grocery" value={totals.grocery} icon={<ShoppingCart className="h-5 w-5" />} />
        <ScoreCard title="Restaurants" value={totals.restaurants} icon={<UtensilsCrossed className="h-5 w-5" />} accent />
      </div>

      {/* Chart */}
      <div className="bg-card rounded-xl border border-border p-5 shadow-card animate-slide-up">
        <h2 className="font-semibold mb-4">Area Comparison</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={facilityCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="area" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="hospitals" fill="hsl(0 84% 60%)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="schools" fill="hsl(280 65% 60%)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="transport" fill="hsl(210 100% 56%)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="grocery" fill="hsl(142 71% 45%)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="restaurants" fill="hsl(45 100% 51%)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border shadow-card animate-slide-up">
        <div className="p-5 border-b border-border">
          <h2 className="font-semibold">Detailed Counts</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Area</TableHead>
              <TableHead>Hospitals</TableHead>
              <TableHead>Schools</TableHead>
              <TableHead>Transport</TableHead>
              <TableHead>Grocery</TableHead>
              <TableHead>Restaurants</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {facilityCounts.map((r) => (
              <TableRow key={r.area}>
                <TableCell className="font-medium">{r.area}</TableCell>
                <TableCell>{r.hospitals}</TableCell>
                <TableCell>{r.schools}</TableCell>
                <TableCell>{r.transport}</TableCell>
                <TableCell>{r.grocery}</TableCell>
                <TableCell>{r.restaurants}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  </AppLayout>
);

export default Facilities;
