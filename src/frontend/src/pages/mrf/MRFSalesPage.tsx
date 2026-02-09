import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MRFSalesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">MRF Sales</h1>
      <Card>
        <CardHeader>
          <CardTitle>Sales Records</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">MRF sales coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
