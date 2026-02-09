import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MRFApprovalQueuePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">MRF Approval Queue</h1>
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">MRF approvals coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
