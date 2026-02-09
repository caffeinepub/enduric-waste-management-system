import { useBackendQuery, useBackendMutation } from './useQueries';
import { Household } from '../backend';

export function useListAllHouseholds() {
  return useBackendQuery<Household[]>(['households'], (actor) => actor.listAllHouseholds());
}

export function useGetHousehold(householdId: string) {
  return useBackendQuery<Household | null>(
    ['household', householdId],
    (actor) => actor.getHousehold(householdId),
    { enabled: !!householdId }
  );
}

export function useAddHousehold() {
  return useBackendMutation(
    (actor, variables: { id: string; household: Household }) =>
      actor.addHousehold(variables.id, variables.household),
    {
      invalidateQueries: [['households']],
    }
  );
}

export function useUpdateHousehold() {
  return useBackendMutation(
    (actor, variables: { id: string; household: Household }) =>
      actor.updateHousehold(variables.id, variables.household),
    {
      invalidateQueries: [['households']],
    }
  );
}

export function useDeleteHousehold() {
  return useBackendMutation(
    (actor, id: string) => actor.deleteHousehold(id),
    {
      invalidateQueries: [['households']],
    }
  );
}
