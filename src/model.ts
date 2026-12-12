export type Person = { id: string; name: string; medication: boolean; role: 'coordinator' | 'volunteer' | 'driver' };
export type Shift = { id: string; day: string; start: string; end: string; task: string; description: string; capacity: number; assigned: string[]; cats: string[]; care?: string; safety?: string; medication?: string; trip?: { cat: string; departure: string; clinic: string; carrier: string } };
// F1 Select demo profile and role (R01). Five simulated profiles from the case personas P1–P5.
export const people: Person[] = [
  { id: 'C', name: 'Coordinator', medication: false, role: 'coordinator' },
  { id: 'S', name: 'Student volunteer', medication: true, role: 'volunteer' },
  { id: 'R', name: 'Retired volunteer', medication: true, role: 'volunteer' },
  { id: 'D', name: 'Volunteer driver', medication: false, role: 'driver' },
  { id: 'N', name: 'New volunteer', medication: false, role: 'volunteer' },
];
// F2 Local shift data for the demo week 7–13 Dec 2026 (R02–R07).
// Fictional demonstration week. Only the two cat notes come from the case.
export const initialShifts: Shift[] = [
  { id:'1', day:'2026-12-07', start:'07:00', end:'10:00', task:'Morning feeding', description:'Feed cats and clean the shelter.', capacity:2, assigned:[], cats:['Miro'], care:'Follow the shelter feeding instructions.', safety:'Miro bites when picked up.' },
  { id:'2', day:'2026-12-08', start:'07:00', end:'10:00', task:'Morning feeding', description:'Feeding and cleaning.', capacity:2, assigned:['R'], cats:['Miro'], safety:'Miro bites when picked up.' },
  { id:'3', day:'2026-12-09', start:'17:00', end:'19:00', task:'Evening feeding', description:'Evening feeding and cleaning.', capacity:2, assigned:[], cats:['Pätkä'], care:'Follow the feeding instructions.' },
  { id:'4', day:'2026-12-09', start:'18:00', end:'19:00', task:'Medication', description:'Independent medication administration (demonstration only).', capacity:1, assigned:[], cats:['Pätkä'], medication:'Pätkä’s medicine at 18:00. Follow the authorized care plan; no dosage is specified in this prototype.' },
  { id:'5', day:'2026-12-10', start:'12:00', end:'14:00', task:'Vet trip', description:'Transport the cat to the clinic.', capacity:1, assigned:[], cats:['Miro'], safety:'Miro bites when picked up.', trip:{cat:'Miro', departure:'12:00', clinic:'Demo Veterinary Clinic, Example Street 1 (fictional address)', carrier:'Secure hard-sided carrier (demo)' } },
  { id:'6', day:'2026-12-11', start:'17:00', end:'19:00', task:'Evening feeding', description:'Feed cats and clean the shelter.', capacity:1, assigned:['S'], cats:['Pätkä'] },
  { id:'7', day:'2026-12-12', start:'10:00', end:'12:00', task:'Adoption visit', description:'Assist with a scheduled adoption visit.', capacity:2, assigned:[], cats:[] },
];
// R07 Remaining places = capacity minus assigned volunteers.
export const remaining = (s: Shift) => s.capacity - s.assigned.length;
// R06 Availability as a text label: Unfilled / Partially Filled / Full.
export const status = (s: Shift) => s.assigned.length === 0 ? 'Unfilled' : remaining(s) === 0 ? 'Full' : 'Partially Filled';
// R17 Overlap: same day and intervals intersect; shifts that only touch at the end points are allowed.
export const overlaps = (a: Shift, b: Shift) => a.day === b.day && a.start < b.end && b.start < a.end;
// F7 / R26 Only the active profile's reserved shifts.
export const personal = (shifts: Shift[], id: string) => shifts.filter(s => s.assigned.includes(id));
// F5 Validate eligibility before any booking is saved (R15–R21). Returns the text shown to the user (R30).
export function bookingError(shifts: Shift[], shiftId: string, person: Person): string | null {
  const shift = shifts.find(s => s.id === shiftId);
  if (!shift) return 'Shift not found.';
  // R15 Duplicate booking is rejected.
  if (shift.assigned.includes(person.id)) return 'You have already booked this shift.';
  // R16 Full shift is rejected.
  if (remaining(shift) <= 0) return 'This shift is full.';
  // R17 Overlapping booking is rejected.
  if (personal(shifts, person.id).some(s => overlaps(s, shift))) return 'This shift overlaps with another booking.';
  // R18 Medication shifts need medication authorisation (new volunteer, P5).
  if (shift.medication && !person.medication) return 'Medication authorization is required.';
  // R21 The coordinator only reviews shifts.
  if (person.role === 'coordinator') return 'The coordinator uses this prototype to review shifts.';
  // R19 The driver takes vet trips only (P4).
  if (person.role === 'driver' && !shift.trip) return 'The driver participates in vet trips only.';
  // R20 The demo vet trip is reserved for the driver.
  if (shift.trip && person.role !== 'driver') return 'This demonstration trip is reserved for the driver.';
  return null;
}
// F6 / R22 An eligible volunteer is added to the assigned list; a rejected request leaves the data unchanged.
export function book(shifts: Shift[], id: string, person: Person) {
  const error = bookingError(shifts, id, person);
  return { error, shifts: error ? shifts : shifts.map(s => s.id === id ? {...s, assigned:[...s.assigned, person.id]} : s) };
}
// F6 / R24–R25 Release removes only the active profile's own booking.
export function cancel(shifts: Shift[], id: string, personId: string) {
  const shift = shifts.find(s => s.id === id);
  if (!shift?.assigned.includes(personId)) return {error:'No personal booking to cancel.', shifts};
  return {error:null, shifts: shifts.map(s => s.id === id ? {...s, assigned:s.assigned.filter(p => p !== personId)} : s)};
}

// Planner-specific functions. A recommendation is a shift that can be booked now.
export const demoDays = Array.from({length:7},(_,i)=>`2026-12-${String(7+i).padStart(2,'0')}`);
// F2 / R02 Weekly and daily coverage counts for the coordinator (P1).
export function coverage(shifts:Shift[]) {
  return { unfilled: shifts.filter(s=>status(s)==='Unfilled').length,
    partial: shifts.filter(s=>status(s)==='Partially Filled').length,
    full: shifts.filter(s=>status(s)==='Full').length,
    assigned: shifts.reduce((n,s)=>n+s.assigned.length,0),
    capacity: shifts.reduce((n,s)=>n+s.capacity,0) };
}
// F2–F3 / R03, R04, R08 Filter by day and by 'Suitable for me', sorted by date and start time.
export function plan(shifts:Shift[], day:string|null, person:Person, suitableOnly:boolean):Shift[] {
  return shifts.filter(s=>(day===null||s.day===day)&&(!suitableOnly||bookingError(shifts,s.id,person)===null))
    .sort((a,b)=>(a.day+a.start).localeCompare(b.day+b.start));
}
