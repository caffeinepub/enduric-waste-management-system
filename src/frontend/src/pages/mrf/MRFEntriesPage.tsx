import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MRFEntriesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">MRF Entries</h1>
      <Card>
        <CardHeader>
          <CardTitle>Dry Waste Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">MRF entries coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
