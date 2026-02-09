import { useState, useEffect } from 'react';
import { Household, Variant_commercial_residential } from '../../backend';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWardOptions } from '../../hooks/useWards';

interface HouseholdFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  household: Household | null;
  onSubmit: (household: Household) => void;
  isSubmitting: boolean;
}

export default function HouseholdFormDialog({
  open,
  onOpenChange,
  household,
  onSubmit,
  isSubmitting,
}: HouseholdFormDialogProps) {
  const { options: wardOptions } = useWardOptions();
  const [formData, setFormData] = useState<Household>({
    householdId: '',
    wardNo: '',
    ownerName: '',
    mobileNo: '',
    propertyType: '',
    userCategory: Variant_commercial_residential.residential,
  });

  useEffect(() => {
    if (household) {
      setFormData(household);
    } else {
      setFormData({
        householdId: '',
        wardNo: '',
        ownerName: '',
        mobileNo: '',
        propertyType: '',
        userCategory: Variant_commercial_residential.residential,
      });
    }
  }, [household, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{household ? 'Edit Household' : 'Add New Household'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="householdId">Household ID</Label>
            <Input
              id="householdId"
              value={formData.householdId}
              onChange={(e) => setFormData({ ...formData, householdId: e.target.value })}
              required
              disabled={!!household}
              placeholder="e.g., HH001"
            />
            {household && (
              <p className="text-xs text-muted-foreground">Household ID cannot be changed</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="wardNo">Ward Number</Label>
            <Select
              value={formData.wardNo}
              onValueChange={(value) => setFormData({ ...formData, wardNo: value })}
              required
            >
              <SelectTrigger id="wardNo">
                <SelectValue placeholder="Select ward" />
              </SelectTrigger>
              <SelectContent>
                {wardOptions
                  .filter((opt) => opt.value !== '')
                  .map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerName">Owner Name</Label>
            <Input
              id="ownerName"
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              required
              placeholder="Full name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobileNo">Mobile Number</Label>
            <Input
              id="mobileNo"
              type="tel"
              value={formData.mobileNo}
              onChange={(e) => setFormData({ ...formData, mobileNo: e.target.value })}
              required
              placeholder="10-digit mobile number"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="propertyType">Property Type</Label>
            <Input
              id="propertyType"
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              required
              placeholder="e.g., House, Apartment, Shop"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="userCategory">User Category</Label>
            <Select
              value={formData.userCategory}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  userCategory: value as Variant_commercial_residential,
                })
              }
              required
            >
              <SelectTrigger id="userCategory">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Variant_commercial_residential.residential}>Residential</SelectItem>
                <SelectItem value={Variant_commercial_residential.commercial}>Commercial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : household ? 'Update Household' : 'Add Household'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
