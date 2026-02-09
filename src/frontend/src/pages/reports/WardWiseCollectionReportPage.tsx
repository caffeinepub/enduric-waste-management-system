import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function WardWiseCollectionReportPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Ward-wise Collection Report</h1>
      <Card>
        <CardHeader>
          <CardTitle>Collection Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Ward-wise report coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
