import { useBackendQuery } from './useQueries';
import { Ward } from '../backend';

export function useListWards() {
  return useBackendQuery<Ward[]>(['wards'], (actor) => actor.listWards());
}

export function useWardOptions() {
  const { data: wards, isLoading } = useListWards();
  
  const options = [
    { value: '', label: 'All Wards' },
    ...(wards || []).map((ward) => ({
      value: ward.wardNo,
      label: `Ward ${ward.wardNo} - ${ward.wardName}`,
    })),
  ];

  return { options, isLoading };
}
