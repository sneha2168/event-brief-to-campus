// Pure rules for the campus events app. No browser APIs here so they can be unit tested.

export type Role = "student" | "admin";

export interface CampusUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  studentId: string;
  department: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  /** yyyy-MM-dd */
  date: string;
  /** HH:mm */
  time: string;
  venue: string;
  organizer: string;
  capacity: number;
}

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  createdAt: string;
}

export interface CampusState {
  events: CampusEvent[];
  registrations: Registration[];
  users: CampusUser[];
  sessionUserId: string | null;
}

export type Result = { ok: true; state: CampusState } | { ok: false; error: string };

export const CATEGORIES = ["Technology", "Cultural", "Sports", "Workshop", "Career", "Social"];

export type WhenFilter = "all" | "upcoming" | "past";

export interface EventFilters {
  q?: string;
  category?: string;
  when?: WhenFilter;
}

export function eventStart(event: CampusEvent): Date {
  return new Date(`${event.date}T${event.time}`);
}

export function isPast(event: CampusEvent, now: Date): boolean {
  return eventStart(event).getTime() < now.getTime();
}

export function seatsTaken(state: CampusState, eventId: string): number {
  return state.registrations.filter((r) => r.eventId === eventId).length;
}

export function seatsLeft(state: CampusState, event: CampusEvent): number {
  return Math.max(0, event.capacity - seatsTaken(state, event.id));
}

export function isRegistered(state: CampusState, userId: string, eventId: string): boolean {
  return state.registrations.some((r) => r.userId === userId && r.eventId === eventId);
}

export function currentUser(state: CampusState): CampusUser | null {
  return state.users.find((u) => u.id === state.sessionUserId) ?? null;
}

export function sortByDate(events: CampusEvent[]): CampusEvent[] {
  return [...events].sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime());
}

export function filterEvents(events: CampusEvent[], filters: EventFilters, now: Date) {
  const q = (filters.q ?? "").trim().toLowerCase();
  const when = filters.when ?? "all";
  return sortByDate(events).filter((event) => {
    if (filters.category && event.category !== filters.category) return false;
    if (when === "upcoming" && isPast(event, now)) return false;
    if (when === "past" && !isPast(event, now)) return false;
    if (!q) return true;
    return [event.title, event.description, event.venue, event.organizer, event.category].some(
      (field) => field.toLowerCase().includes(q),
    );
  });
}

export function registerForEvent(
  state: CampusState,
  userId: string,
  eventId: string,
  now: Date,
  newId: string,
): Result {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return { ok: false, error: "Please sign in to register." };
  if (user.role !== "student") return { ok: false, error: "Only students can register for events." };
  const event = state.events.find((e) => e.id === eventId);
  if (!event) return { ok: false, error: "This event no longer exists." };
  if (isPast(event, now)) return { ok: false, error: "This event has already taken place." };
  if (isRegistered(state, userId, eventId))
    return { ok: false, error: "You are already registered for this event." };
  if (seatsLeft(state, event) <= 0) return { ok: false, error: "This event is full." };
  return {
    ok: true,
    state: {
      ...state,
      registrations: [
        ...state.registrations,
        { id: newId, eventId, userId, createdAt: now.toISOString() },
      ],
    },
  };
}

export function cancelRegistration(state: CampusState, userId: string, eventId: string): Result {
  if (!isRegistered(state, userId, eventId))
    return { ok: false, error: "You are not registered for this event." };
  return {
    ok: true,
    state: {
      ...state,
      registrations: state.registrations.filter(
        (r) => !(r.userId === userId && r.eventId === eventId),
      ),
    },
  };
}

function requireAdmin(state: CampusState): string | null {
  return currentUser(state)?.role === "admin" ? null : "Only administrators can manage events.";
}

export function validateEvent(state: CampusState, event: CampusEvent): string | null {
  if (!event.title.trim()) return "Give the event a title.";
  if (!event.description.trim()) return "Add a short description.";
  if (!event.category.trim()) return "Choose a category.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date)) return "Choose a date.";
  if (!/^\d{2}:\d{2}$/.test(event.time)) return "Choose a start time.";
  if (!event.venue.trim()) return "Add a venue.";
  if (!Number.isInteger(event.capacity) || event.capacity < 1)
    return "Capacity must be a whole number of at least 1.";
  const taken = seatsTaken(state, event.id);
  if (event.capacity < taken)
    return `Capacity can't be lower than the ${taken} students already registered.`;
  return null;
}

export function saveEvent(state: CampusState, event: CampusEvent): Result {
  const denied = requireAdmin(state);
  if (denied) return { ok: false, error: denied };
  const invalid = validateEvent(state, event);
  if (invalid) return { ok: false, error: invalid };
  const exists = state.events.some((e) => e.id === event.id);
  return {
    ok: true,
    state: {
      ...state,
      events: exists
        ? state.events.map((e) => (e.id === event.id ? event : e))
        : [...state.events, event],
    },
  };
}

export function deleteEvent(state: CampusState, eventId: string): Result {
  const denied = requireAdmin(state);
  if (denied) return { ok: false, error: denied };
  return {
    ok: true,
    state: {
      ...state,
      events: state.events.filter((e) => e.id !== eventId),
      registrations: state.registrations.filter((r) => r.eventId !== eventId),
    },
  };
}

export function signUpStudent(
  state: CampusState,
  input: Omit<CampusUser, "id" | "role">,
  newId: string,
): Result {
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim()) return { ok: false, error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  if (!input.studentId.trim()) return { ok: false, error: "Enter your student ID." };
  if (!input.department.trim()) return { ok: false, error: "Enter your department." };
  if (input.password.length < 6)
    return { ok: false, error: "Password must be at least 6 characters." };
  if (state.users.some((u) => u.email === email))
    return { ok: false, error: "An account with this email already exists." };
  const user: CampusUser = {
    id: newId,
    role: "student",
    name: input.name.trim(),
    email,
    password: input.password,
    studentId: input.studentId.trim(),
    department: input.department.trim(),
  };
  return { ok: true, state: { ...state, users: [...state.users, user], sessionUserId: newId } };
}

export function signIn(state: CampusState, email: string, password: string): Result {
  const user = state.users.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password,
  );
  if (!user) return { ok: false, error: "Email or password is incorrect." };
  return { ok: true, state: { ...state, sessionUserId: user.id } };
}
