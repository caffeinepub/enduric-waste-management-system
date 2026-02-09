import { useState } from 'react';
import { useBackendQuery, useBackendMutation } from '../../hooks/useQueries';
import { Ward } from '../../backend';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit } from 'lucide-react';
import { toast } from 'sonner';

export default function WardsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWard, setEditingWard] = useState<Ward | null>(null);
  const [formData, setFormData] = useState({ wardNo: '', wardName: '', area: '' });

  const { data: wards, isLoading } = useBackendQuery<Ward[]>(['wards'], (actor) => actor.listWards());

  const addWardMutation = useBackendMutation(
    (actor, variables: Ward) => actor.addWard(variables.wardNo, variables),
    {
      onSuccess: () => {
        toast.success('Ward added successfully');
        setIsDialogOpen(false);
        setFormData({ wardNo: '', wardName: '', area: '' });
      },
      invalidateQueries: [['wards']],
    }
  );

  const updateWardMutation = useBackendMutation(
    (actor, variables: Ward) => actor.updateWard(variables.wardNo, variables),
    {
      onSuccess: () => {
        toast.success('Ward updated successfully');
        setIsDialogOpen(false);
        setEditingWard(null);
        setFormData({ wardNo: '', wardName: '', area: '' });
      },
      invalidateQueries: [['wards']],
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ward: Ward = {
      wardNo: formData.wardNo,
      wardName: formData.wardName,
      area: formData.area,
    };

    if (editingWard) {
      updateWardMutation.mutate(ward);
    } else {
      addWardMutation.mutate(ward);
    }
  };

  const handleEdit = (ward: Ward) => {
    setEditingWard(ward);
    setFormData({ wardNo: ward.wardNo, wardName: ward.wardName, area: ward.area });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Wards Management</h1>
          <p className="text-muted-foreground">Manage municipal wards</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingWard(null); setFormData({ wardNo: '', wardName: '', area: '' }); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Ward
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingWard ? 'Edit Ward' : 'Add New Ward'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="wardNo">Ward Number</Label>
                <Input
                  id="wardNo"
                  value={formData.wardNo}
                  onChange={(e) => setFormData({ ...formData, wardNo: e.target.value })}
                  required
                  disabled={!!editingWard}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wardName">Ward Name</Label>
                <Input
                  id="wardName"
                  value={formData.wardName}
                  onChange={(e) => setFormData({ ...formData, wardName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Area</Label>
                <Input
                  id="area"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={addWardMutation.isPending || updateWardMutation.isPending}>
                {addWardMutation.isPending || updateWardMutation.isPending ? 'Saving...' : editingWard ? 'Update Ward' : 'Add Ward'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Wards</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ward No</TableHead>
                  <TableHead>Ward Name</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wards && wards.length > 0 ? (
                  wards.map((ward) => (
                    <TableRow key={ward.wardNo}>
                      <TableCell className="font-medium">{ward.wardNo}</TableCell>
                      <TableCell>{ward.wardName}</TableCell>
                      <TableCell>{ward.area}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(ward)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No wards found. Add your first ward to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
