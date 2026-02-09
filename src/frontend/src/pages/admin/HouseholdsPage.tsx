import { useState, useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { Household } from '../../backend';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Eye, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  useListAllHouseholds,
  useAddHousehold,
  useUpdateHousehold,
  useDeleteHousehold,
} from '../../hooks/useHouseholds';
import { useWardOptions } from '../../hooks/useWards';
import HouseholdFormDialog from '../../components/admin/HouseholdFormDialog';

export default function HouseholdsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHousehold, setEditingHousehold] = useState<Household | null>(null);
  const [deletingHouseholdId, setDeletingHouseholdId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedWard, setSelectedWard] = useState('');

  const { data: households, isLoading } = useListAllHouseholds();
  const { options: wardOptions } = useWardOptions();

  const addMutation = useAddHousehold();
  const updateMutation = useUpdateHousehold();
  const deleteMutation = useDeleteHousehold();

  const filteredHouseholds = useMemo(() => {
    if (!households) return [];

    return households.filter((household) => {
      const matchesSearch =
        searchText === '' ||
        household.householdId.toLowerCase().includes(searchText.toLowerCase()) ||
        household.ownerName.toLowerCase().includes(searchText.toLowerCase());

      const matchesWard = selectedWard === '' || household.wardNo === selectedWard;

      return matchesSearch && matchesWard;
    });
  }, [households, searchText, selectedWard]);

  const handleSubmit = (household: Household) => {
    if (editingHousehold) {
      updateMutation.mutate(
        { id: household.householdId, household },
        {
          onSuccess: () => {
            toast.success('Household updated successfully');
            setIsDialogOpen(false);
            setEditingHousehold(null);
          },
          onError: (error: any) => {
            toast.error(`Failed to update household: ${error.message || 'Unknown error'}`);
          },
        }
      );
    } else {
      addMutation.mutate(
        { id: household.householdId, household },
        {
          onSuccess: () => {
            toast.success('Household added successfully');
            setIsDialogOpen(false);
          },
          onError: (error: any) => {
            toast.error(`Failed to add household: ${error.message || 'Unknown error'}`);
          },
        }
      );
    }
  };

  const handleEdit = (household: Household) => {
    setEditingHousehold(household);
    setIsDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingHouseholdId) return;

    deleteMutation.mutate(deletingHouseholdId, {
      onSuccess: () => {
        toast.success('Household deleted successfully');
        setDeletingHouseholdId(null);
      },
      onError: (error: any) => {
        toast.error(`Failed to delete household: ${error.message || 'Unknown error'}`);
        setDeletingHouseholdId(null);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Households Management</h1>
          <p className="text-muted-foreground">Manage household registrations and details</p>
        </div>
        <Button
          onClick={() => {
            setEditingHousehold(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Household
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter & Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by ID or owner name..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ward">Filter by Ward</Label>
              <Select value={selectedWard} onValueChange={setSelectedWard}>
                <SelectTrigger id="ward">
                  <SelectValue placeholder="All Wards" />
                </SelectTrigger>
                <SelectContent>
                  {wardOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            All Households
            {filteredHouseholds.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({filteredHouseholds.length} {filteredHouseholds.length === 1 ? 'household' : 'households'})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading households...</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Household ID</TableHead>
                    <TableHead>Ward</TableHead>
                    <TableHead>Owner Name</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Property Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHouseholds.length > 0 ? (
                    filteredHouseholds.map((household) => (
                      <TableRow key={household.householdId}>
                        <TableCell className="font-medium">{household.householdId}</TableCell>
                        <TableCell>{household.wardNo}</TableCell>
                        <TableCell>{household.ownerName}</TableCell>
                        <TableCell>{household.mobileNo}</TableCell>
                        <TableCell>{household.propertyType}</TableCell>
                        <TableCell>
                          <Badge variant={household.userCategory === 'commercial' ? 'default' : 'secondary'}>
                            {household.userCategory === 'commercial' ? 'Commercial' : 'Residential'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link to={`/admin/households/${household.householdId}`}>
                              <Button variant="ghost" size="sm" title="View Details">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(household)}
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingHouseholdId(household.householdId)}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        {searchText || selectedWard
                          ? 'No households match your filters.'
                          : 'No households found. Add your first household to get started.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <HouseholdFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        household={editingHousehold}
        onSubmit={handleSubmit}
        isSubmitting={addMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={!!deletingHouseholdId} onOpenChange={() => setDeletingHouseholdId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Household</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this household? This action cannot be undone and will remove all
              associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
