import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Int "mo:core/Int";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Custom role mapping for application-specific roles
  // We map: Admin -> #admin, Supervisor -> #user, Safai Mitra -> #user
  // Additional role data stored separately for finer control
  public type AppRole = {
    #admin;
    #supervisor;
    #safaiMitra;
  };

  public type UserProfile = {
    name : Text;
    appRole : ?AppRole;
    assignedWards : [Text];
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (caller.isAnonymous()) {
      return null;
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin-only: Assign application-specific roles
  public shared ({ caller }) func assignAppRole(user : Principal, role : AppRole, assignedWards : [Text]) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };

    let existingProfile = switch (userProfiles.get(user)) {
      case (null) { { name = ""; appRole = ?role; assignedWards = assignedWards } };
      case (?profile) { { name = profile.name; appRole = ?role; assignedWards = assignedWards } };
    };
    userProfiles.add(user, existingProfile);
  };

  // Helper function to check app-specific roles
  func hasAppRole(caller : Principal, requiredRole : AppRole) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true; // Admins have all permissions
    };
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (profile.appRole) {
          case (null) { false };
          case (?role) { role == requiredRole };
        };
      };
    };
  };

  func isSafaiMitraOrSupervisor(caller : Principal) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (profile.appRole) {
          case (null) { false };
          case (?#safaiMitra) { true };
          case (?#supervisor) { true };
          case (?#admin) { true };
        };
      };
    };
  };

  // Ward Management
  public type Ward = {
    wardNo : Text;
    wardName : Text;
    area : Text;
  };

  let wards = Map.empty<Text, Ward>();

  public shared ({ caller }) func addWard(wardNo : Text, ward : Ward) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add wards");
    };
    wards.add(wardNo, ward);
  };

  public shared ({ caller }) func updateWard(wardNo : Text, ward : Ward) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update wards");
    };
    wards.add(wardNo, ward);
  };

  public query ({ caller }) func getWard(wardNo : Text) : async ?Ward {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view wards");
    };
    wards.get(wardNo);
  };

  public query ({ caller }) func listWards() : async [Ward] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list wards");
    };
    wards.values().toArray();
  };

  // Household Management
  module Entry {
    public type Status = {
      #wetCollected;
      #dryCollected;
      #mixedWaste;
      #notGiven;
    };

    public type WasteEntry = {
      safaiMitra : Principal;
      wardNo : Text;
      timestamp : Int;
      status : Status;
      photo : ?Storage.ExternalBlob;
      gpsLocation : ?{ latitude : Float; longitude : Float };
    };
  };

  public type Household = {
    householdId : Text;
    wardNo : Text;
    ownerName : Text;
    mobileNo : Text;
    propertyType : Text;
    userCategory : {
      #residential;
      #commercial;
    };
  };

  module WasteKey {
    public func compare(key1 : (Text, Text, Text), key2 : (Text, Text, Text)) : Order.Order {
      switch (Text.compare(key1.0, key2.0)) {
        case (#equal) {
          switch (Text.compare(key1.1, key2.1)) {
            case (#equal) { Text.compare(key1.2, key2.2) };
            case (order) { order };
          };
        };
        case (order) { order };
      };
    };
  };

  type WasteKey = (Text, Text, Text); // (householdId, wardNo, safaiMitra)
  let wasteData = Map.empty<WasteKey, List.List<Entry.WasteEntry>>();
  let households = Map.empty<Text, Household>();

  // Admin-only: Add household
  public shared ({ caller }) func addHousehold(id : Text, household : Household) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add households");
    };
    households.add(id, household);
  };

  // Admin-only: Update household
  public shared ({ caller }) func updateHousehold(id : Text, household : Household) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update households");
    };
    households.add(id, household);
  };

  // Admin-only: Delete household
  public shared ({ caller }) func deleteHousehold(id : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete households");
    };
    households.remove(id);
  };

  // Authenticated users can view households
  public query ({ caller }) func getHousehold(id : Text) : async ?Household {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view households");
    };
    households.get(id);
  };

  public query ({ caller }) func getHouseholdsByWard(wardNo : Text) : async [Household] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view households");
    };
    households.values().filter(func(h) { h.wardNo == wardNo }).toArray();
  };

  public query ({ caller }) func listAllHouseholds() : async [Household] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list households");
    };
    households.values().toArray();
  };

  // Waste Collection Entry (Safai Mitra or Admin)
  public shared ({ caller }) func addEntry(wasteEntry : Entry.WasteEntry, householdId : Text) : async () {
    if (not isSafaiMitraOrSupervisor(caller)) {
      Runtime.trap("Unauthorized: Only Safai Mitra, Supervisors, or Admins can add waste entries");
    };

    // Verify the caller is the safaiMitra in the entry or is an admin
    if (wasteEntry.safaiMitra != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only add entries for yourself");
    };

    let key = (householdId, wasteEntry.wardNo, wasteEntry.safaiMitra.toText());
    let entries = switch (wasteData.get(key)) {
      case (null) {
        let newList = List.empty<Entry.WasteEntry>();
        newList.add(wasteEntry);
        newList;
      };
      case (?existingEntries) {
        existingEntries.add(wasteEntry);
        existingEntries;
      };
    };
    wasteData.add(key, entries);
  };

  public shared ({ caller }) func addEntryWithPhoto(wasteEntry : Entry.WasteEntry, householdId : Text) : async () {
    if (not isSafaiMitraOrSupervisor(caller)) {
      Runtime.trap("Unauthorized: Only Safai Mitra, Supervisors, or Admins can add waste entries");
    };

    // Verify the caller is the safaiMitra in the entry or is an admin
    if (wasteEntry.safaiMitra != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only add entries for yourself");
    };

    let key = (householdId, wasteEntry.wardNo, wasteEntry.safaiMitra.toText());
    let entries = switch (wasteData.get(key)) {
      case (null) {
        let newList = List.empty<Entry.WasteEntry>();
        newList.add(wasteEntry);
        newList;
      };
      case (?existingEntries) {
        existingEntries.add(wasteEntry);
        existingEntries;
      };
    };
    wasteData.add(key, entries);
  };

  // Admin override: Update any entry
  public shared ({ caller }) func updateEntry(householdId : Text, wardNo : Text, safaiMitra : Principal, entryIndex : Nat, updatedEntry : Entry.WasteEntry) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update entries");
    };

    let key = (householdId, wardNo, safaiMitra.toText());
    switch (wasteData.get(key)) {
      case (null) { Runtime.trap("Entry not found") };
      case (?entries) {
        let entriesArray = entries.toArray();
        if (entryIndex >= entriesArray.size()) {
          Runtime.trap("Invalid entry index");
        };
        let newEntries = List.fromArray<Entry.WasteEntry>(
          Array.tabulate<Entry.WasteEntry>(
            entriesArray.size(),
            func(i) {
              if (i == entryIndex) { updatedEntry } else { entriesArray[i] };
            },
          )
        );
        wasteData.add(key, newEntries);
      };
    };
  };

  // Query functions - Supervisor and Admin can view all, Safai Mitra can view own
  public query ({ caller }) func getDailyEntries(homeId : Text, wardNo : Text, safaiMitra : Principal, timestamp : Int) : async [Entry.WasteEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view entries");
    };

    // Safai Mitra can only view their own entries
    if (caller != safaiMitra and not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own entries");
    };

    let key = (homeId, wardNo, safaiMitra.toText());
    switch (wasteData.get(key)) {
      case (null) { [] };
      case (?entries) {
        entries.toArray().filter(func(e) { isWithin24Hours(e.timestamp, timestamp) });
      };
    };
  };

  public query ({ caller }) func getAllEntries(householdId : Text, wardNo : Text, safaiMitra : Principal) : async [Entry.WasteEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view entries");
    };

    // Safai Mitra can only view their own entries
    if (caller != safaiMitra and not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own entries");
    };

    let key = (householdId, wardNo, safaiMitra.toText());
    switch (wasteData.get(key)) {
      case (null) { [] : [Entry.WasteEntry] };
      case (?entries) {
        entries.toArray();
      };
    };
  };

  public query ({ caller }) func getCombinedEntries(householdId : Text, wardNo : Text) : async [Entry.WasteEntry] {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors and admins can view combined entries");
    };

    let keys = wasteData.keys().toArray();
    let validKeys = keys.filter(
      func(k) { k.0 == householdId and k.1 == wardNo }
    );

    let outputEntries = List.empty<Entry.WasteEntry>();
    for (key in validKeys.values()) {
      switch (wasteData.get(key)) {
        case (null) {};
        case (?entries) {
          let entriesArray = entries.toArray();
          for (entry in entriesArray.values()) {
            outputEntries.add(entry);
          };
        };
      };
    };
    outputEntries.toArray();
  };

  public query ({ caller }) func getEntries(householdId : Text, entriesPerDay : Nat) : async [Entry.WasteEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view entries");
    };

    switch (wasteData.get((householdId, "", caller.toText()))) {
      case (null) { [] : [Entry.WasteEntry] };
      case (?entries) {
        let entriesArray = entries.toArray();
        let limitedEntries = entriesArray.sliceToArray(0, entriesPerDay : Nat);
        limitedEntries;
      };
    };
  };

  public query ({ caller }) func getEntriesByDateRange(householdId : Text, startTimestamp : Int, endTimestamp : Int, entriesPerDay : Nat) : async [Entry.WasteEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view entries");
    };

    switch (wasteData.get((householdId, "", caller.toText()))) {
      case (null) { [] : [Entry.WasteEntry] };
      case (?entries) {
        let entriesArray = entries.toArray();
        let limitedEntries = entriesArray.sliceToArray(0, entriesPerDay : Nat);
        limitedEntries.filter(
          func(entry) { entry.timestamp >= startTimestamp and entry.timestamp <= endTimestamp }
        );
      };
    };
  };

  public query ({ caller }) func count(householdId : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can count entries");
    };

    switch (wasteData.get((householdId, "", caller.toText()))) {
      case (null) { 0 };
      case (?entries) { entries.toArray().size() };
    };
  };

  // Day End Submission (Safai Mitra only for own data)
  type DayEndRecord = {
    safaiMitra : Principal;
    date : { year : Int; month : Int; day : Int };
    wardNo : Text;
    submitted : Bool;
  };

  let dayEndRecords = Map.empty<Text, DayEndRecord>(); // Key: "principal-year-month-day-ward"

  public shared ({ caller }) func markDayEnd(day : { year : Int; month : Int; day : Int }, wardNo : Text) : async () {
    if (not hasAppRole(caller, #safaiMitra) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only Safai Mitra can mark day end");
    };

    let key = caller.toText() # "-" # day.year.toText() # "-" # day.month.toText() # "-" # day.day.toText() # "-" # wardNo;
    let record : DayEndRecord = {
      safaiMitra = caller;
      date = day;
      wardNo = wardNo;
      submitted = true;
    };
    dayEndRecords.add(key, record);
  };

  public query ({ caller }) func isDayEndSubmitted(safaiMitra : Principal, day : { year : Int; month : Int; day : Int }, wardNo : Text) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can check day end status");
    };

    let key = safaiMitra.toText() # "-" # day.year.toText() # "-" # day.month.toText() # "-" # day.day.toText() # "-" # wardNo;
    switch (dayEndRecords.get(key)) {
      case (null) { false };
      case (?record) { record.submitted };
    };
  };

  // MRF Centre Module
  public type MRFEntry = {
    entryId : Text;
    date : Int;
    categories : {
      plastic : Float;
      paper : Float;
      metal : Float;
      glass : Float;
      ewaste : Float;
    };
    totalWeight : Float;
    approved : Bool;
    approvedBy : ?Principal;
    notes : Text;
  };

  let mrfEntries = Map.empty<Text, MRFEntry>();

  public shared ({ caller }) func addMRFEntry(entry : MRFEntry) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add MRF entries");
    };
    mrfEntries.add(entry.entryId, entry);
  };

  public shared ({ caller }) func approveMRFEntry(entryId : Text, approved : Bool, notes : Text) : async () {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors can approve MRF entries");
    };

    switch (mrfEntries.get(entryId)) {
      case (null) { Runtime.trap("MRF entry not found") };
      case (?entry) {
        let updatedEntry : MRFEntry = {
          entryId = entry.entryId;
          date = entry.date;
          categories = entry.categories;
          totalWeight = entry.totalWeight;
          approved = approved;
          approvedBy = ?caller;
          notes = notes;
        };
        mrfEntries.add(entryId, updatedEntry);
      };
    };
  };

  public query ({ caller }) func getMRFEntry(entryId : Text) : async ?MRFEntry {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view MRF entries");
    };
    mrfEntries.get(entryId);
  };

  public query ({ caller }) func listMRFEntries() : async [MRFEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list MRF entries");
    };
    mrfEntries.values().toArray();
  };

  public query ({ caller }) func getPendingMRFEntries() : async [MRFEntry] {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors can view pending MRF entries");
    };
    mrfEntries.values().filter(func(e) { not e.approved }).toArray();
  };

  // Wet Waste Processing Module
  public type WetWasteEntry = {
    entryId : Text;
    date : Int;
    weightReceived : Float;
    compostProduced : Float;
  };

  let wetWasteEntries = Map.empty<Text, WetWasteEntry>();

  public shared ({ caller }) func addWetWasteEntry(entry : WetWasteEntry) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add wet waste entries");
    };
    wetWasteEntries.add(entry.entryId, entry);
  };

  public query ({ caller }) func getWetWasteEntry(entryId : Text) : async ?WetWasteEntry {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view wet waste entries");
    };
    wetWasteEntries.get(entryId);
  };

  public query ({ caller }) func listWetWasteEntries() : async [WetWasteEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list wet waste entries");
    };
    wetWasteEntries.values().toArray();
  };

  // IEC Activity Module
  public type IECActivity = {
    activityId : Text;
    activityName : Text;
    location : Text;
    date : Int;
    participants : Nat;
    awarenessCategory : Text;
    photos : [Storage.ExternalBlob];
  };

  let iecActivities = Map.empty<Text, IECActivity>();

  public shared ({ caller }) func addIECActivity(activity : IECActivity) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add IEC activities");
    };
    iecActivities.add(activity.activityId, activity);
  };

  public query ({ caller }) func getIECActivity(activityId : Text) : async ?IECActivity {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view IEC activities");
    };
    iecActivities.get(activityId);
  };

  public query ({ caller }) func listIECActivities() : async [IECActivity] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list IEC activities");
    };
    iecActivities.values().toArray();
  };

  // Vehicle Module
  public type VehicleTrip = {
    tripId : Text;
    date : Int;
    vehicleId : Text;
    startLocation : Text;
    endLocation : Text;
    routeNotes : Text;
    fuelUsed : Float;
  };

  let vehicleTrips = Map.empty<Text, VehicleTrip>();

  public shared ({ caller }) func addVehicleTrip(trip : VehicleTrip) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add vehicle trips");
    };
    vehicleTrips.add(trip.tripId, trip);
  };

  public query ({ caller }) func getVehicleTrip(tripId : Text) : async ?VehicleTrip {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view vehicle trips");
    };
    vehicleTrips.get(tripId);
  };

  public query ({ caller }) func listVehicleTrips() : async [VehicleTrip] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can list vehicle trips");
    };
    vehicleTrips.values().toArray();
  };

  // Dashboard KPIs (Admin and Supervisor)
  public query ({ caller }) func getDashboardKPIs() : async {
    totalHouseholds : Nat;
    todayCollectionPercentage : Float;
    totalWetCollectedToday : Float;
    totalDryCollectedToday : Float;
    mrfRevenueMonthToDate : Float;
    compostStock : Float;
    activeWorkers : Nat;
  } {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors and admins can view dashboard KPIs");
    };

    // Placeholder calculations - would need actual implementation
    {
      totalHouseholds = households.size();
      todayCollectionPercentage = 0.0;
      totalWetCollectedToday = 0.0;
      totalDryCollectedToday = 0.0;
      mrfRevenueMonthToDate = 0.0;
      compostStock = 0.0;
      activeWorkers = 0;
    };
  };

  // Reporting (Supervisor and Admin)
  public query ({ caller }) func getWardWiseCollectionReport(startDate : Int, endDate : Int) : async [(Text, Float)] {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors and admins can view reports");
    };

    // Placeholder - would need actual implementation
    [];
  };

  public query ({ caller }) func getSafaiMitraPerformanceReport(safaiMitra : Principal, startDate : Int, endDate : Int) : async {
    scansPerDay : Float;
    missedHouseholds : Nat;
  } {
    if (not hasAppRole(caller, #supervisor) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only supervisors and admins can view performance reports");
    };

    // Placeholder - would need actual implementation
    {
      scansPerDay = 0.0;
      missedHouseholds = 0;
    };
  };

  // Helper functions
  func isWithin24Hours(timestamp1 : Int, timestamp2 : Int) : Bool {
    if (timestamp2 < timestamp1) {
      return false;
    };

    let durationInNanoseconds = 24 * 60 * 60 * 1000000000;
    if (timestamp2 > timestamp1 + durationInNanoseconds) {
      return false;
    };
    true;
  };
};
