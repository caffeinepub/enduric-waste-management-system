import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Attendance</h1>
      <Card>
        <CardHeader>
          <CardTitle>Worker Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Attendance tracking coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
