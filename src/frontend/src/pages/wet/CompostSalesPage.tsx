import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function CompostSalesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Compost Sales</h1>
      <Card>
        <CardHeader>
          <CardTitle>Sales Records</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Compost sales coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
