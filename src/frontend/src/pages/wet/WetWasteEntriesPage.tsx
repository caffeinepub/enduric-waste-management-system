import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function WetWasteEntriesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Wet Waste Processing</h1>
      <Card>
        <CardHeader>
          <CardTitle>Wet Waste Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Wet waste entries coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
