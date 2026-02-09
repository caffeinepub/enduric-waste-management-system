import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function EndDaySubmissionPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">End Day Submission</h1>
      <Card>
        <CardHeader>
          <CardTitle>Submit Day</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">End day submission coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
