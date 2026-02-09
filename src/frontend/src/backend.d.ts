import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface WasteEntry {
    status: Status;
    safaiMitra: Principal;
    gpsLocation?: {
        latitude: number;
        longitude: number;
    };
    timestamp: bigint;
    wardNo: string;
    photo?: ExternalBlob;
}
export interface WetWasteEntry {
    date: bigint;
    weightReceived: number;
    entryId: string;
    compostProduced: number;
}
export interface MRFEntry {
    categories: {
        metal: number;
        ewaste: number;
        plastic: number;
        glass: number;
        paper: number;
    };
    date: bigint;
    approvedBy?: Principal;
    entryId: string;
    approved: boolean;
    notes: string;
    totalWeight: number;
}
export interface VehicleTrip {
    date: bigint;
    tripId: string;
    fuelUsed: number;
    endLocation: string;
    routeNotes: string;
    startLocation: string;
    vehicleId: string;
}
export interface Ward {
    area: string;
    wardName: string;
    wardNo: string;
}
export interface Household {
    householdId: string;
    ownerName: string;
    propertyType: string;
    userCategory: Variant_commercial_residential;
    mobileNo: string;
    wardNo: string;
}
export interface UserProfile {
    appRole?: AppRole;
    name: string;
    assignedWards: Array<string>;
}
export interface IECActivity {
    participants: bigint;
    activityName: string;
    date: bigint;
    activityId: string;
    awarenessCategory: string;
    location: string;
    photos: Array<ExternalBlob>;
}
export enum AppRole {
    supervisor = "supervisor",
    admin = "admin",
    safaiMitra = "safaiMitra"
}
export enum Status {
    dryCollected = "dryCollected",
    notGiven = "notGiven",
    wetCollected = "wetCollected",
    mixedWaste = "mixedWaste"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_commercial_residential {
    commercial = "commercial",
    residential = "residential"
}
export interface backendInterface {
    addEntry(wasteEntry: WasteEntry, householdId: string): Promise<void>;
    addEntryWithPhoto(wasteEntry: WasteEntry, householdId: string): Promise<void>;
    addHousehold(id: string, household: Household): Promise<void>;
    addIECActivity(activity: IECActivity): Promise<void>;
    addMRFEntry(entry: MRFEntry): Promise<void>;
    addVehicleTrip(trip: VehicleTrip): Promise<void>;
    addWard(wardNo: string, ward: Ward): Promise<void>;
    addWetWasteEntry(entry: WetWasteEntry): Promise<void>;
    approveMRFEntry(entryId: string, approved: boolean, notes: string): Promise<void>;
    assignAppRole(user: Principal, role: AppRole, assignedWards: Array<string>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    count(householdId: string): Promise<bigint>;
    deleteHousehold(id: string): Promise<void>;
    getAllEntries(householdId: string, wardNo: string, safaiMitra: Principal): Promise<Array<WasteEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCombinedEntries(householdId: string, wardNo: string): Promise<Array<WasteEntry>>;
    getDailyEntries(homeId: string, wardNo: string, safaiMitra: Principal, timestamp: bigint): Promise<Array<WasteEntry>>;
    getDashboardKPIs(): Promise<{
        totalDryCollectedToday: number;
        activeWorkers: bigint;
        compostStock: number;
        mrfRevenueMonthToDate: number;
        totalHouseholds: bigint;
        totalWetCollectedToday: number;
        todayCollectionPercentage: number;
    }>;
    getEntries(householdId: string, entriesPerDay: bigint): Promise<Array<WasteEntry>>;
    getEntriesByDateRange(householdId: string, startTimestamp: bigint, endTimestamp: bigint, entriesPerDay: bigint): Promise<Array<WasteEntry>>;
    getHousehold(id: string): Promise<Household | null>;
    getHouseholdsByWard(wardNo: string): Promise<Array<Household>>;
    getIECActivity(activityId: string): Promise<IECActivity | null>;
    getMRFEntry(entryId: string): Promise<MRFEntry | null>;
    getPendingMRFEntries(): Promise<Array<MRFEntry>>;
    getSafaiMitraPerformanceReport(safaiMitra: Principal, startDate: bigint, endDate: bigint): Promise<{
        scansPerDay: number;
        missedHouseholds: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVehicleTrip(tripId: string): Promise<VehicleTrip | null>;
    getWard(wardNo: string): Promise<Ward | null>;
    getWardWiseCollectionReport(startDate: bigint, endDate: bigint): Promise<Array<[string, number]>>;
    getWetWasteEntry(entryId: string): Promise<WetWasteEntry | null>;
    isCallerAdmin(): Promise<boolean>;
    isDayEndSubmitted(safaiMitra: Principal, day: {
        day: bigint;
        month: bigint;
        year: bigint;
    }, wardNo: string): Promise<boolean>;
    listAllHouseholds(): Promise<Array<Household>>;
    listIECActivities(): Promise<Array<IECActivity>>;
    listMRFEntries(): Promise<Array<MRFEntry>>;
    listVehicleTrips(): Promise<Array<VehicleTrip>>;
    listWards(): Promise<Array<Ward>>;
    listWetWasteEntries(): Promise<Array<WetWasteEntry>>;
    markDayEnd(day: {
        day: bigint;
        month: bigint;
        year: bigint;
    }, wardNo: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateEntry(householdId: string, wardNo: string, safaiMitra: Principal, entryIndex: bigint, updatedEntry: WasteEntry): Promise<void>;
    updateHousehold(id: string, household: Household): Promise<void>;
    updateWard(wardNo: string, ward: Ward): Promise<void>;
}
