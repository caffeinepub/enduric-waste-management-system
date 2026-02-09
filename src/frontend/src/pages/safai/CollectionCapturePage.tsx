import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function CollectionCapturePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Collection Capture</h1>
      <Card>
        <CardHeader>
          <CardTitle>Record Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Collection capture coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
