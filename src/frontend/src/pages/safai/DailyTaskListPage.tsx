import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function DailyTaskListPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Daily Task List</h1>
      <Card>
        <CardHeader>
          <CardTitle>Today's Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Task list coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
