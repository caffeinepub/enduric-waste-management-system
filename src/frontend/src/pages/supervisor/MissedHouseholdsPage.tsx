import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MissedHouseholdsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Missed Households</h1>
      <Card>
        <CardHeader>
          <CardTitle>Missed Collections</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Missed households coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
