import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function RoleAssignmentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Role Assignment</h1>
      <Card>
        <CardHeader>
          <CardTitle>Assign Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Role assignment coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
