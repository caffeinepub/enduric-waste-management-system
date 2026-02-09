import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function IECActivitiesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">IEC Activities</h1>
      <Card>
        <CardHeader>
          <CardTitle>Awareness Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">IEC activities coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
