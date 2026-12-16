import { useSyncExternalStore } from "react";
import {
  cancelRegistration,
  currentUser,
  deleteEvent,
  registerForEvent,
  saveEvent,
  signIn,
  signUpStudent,
  type CampusEvent,
  type CampusState,
  type CampusUser,
  type Result,
} from "./campus-logic";
import { seedState } from "./campus-seed";

const STORAGE_KEY = "campus-events:v1";

let cache: CampusState | null = null;
const listeners = new Set<() => void>();

function read(): CampusState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      cache = JSON.parse(raw) as CampusState;
      return cache;
    }
  } catch {
    // Unreadable storage falls back to the sample data.
  }
  cache = seedState;
  return cache;
}

function write(next: CampusState) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be full or blocked; the app keeps working for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getServerSnapshot = () => seedState;

/** Everything saved in Local Storage; re-renders when it changes. */
export function useCampus(): CampusState {
  return useSyncExternalStore(subscribe, read, getServerSnapshot);
}

export function useCurrentUser(): CampusUser | null {
  return currentUser(useCampus());
}

/** False during server rendering and the first browser render, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export type ActionResult = { ok: true } | { ok: false; error: string };

function commit(result: Result): ActionResult {
  if (!result.ok) return result;
  write(result.state);
  return { ok: true };
}

export const campusActions = {
  currentUser() {
    return currentUser(read());
  },
  signUp(input: Omit<CampusUser, "id" | "role">) {
    return commit(signUpStudent(read(), input, crypto.randomUUID()));
  },
  signIn(email: string, password: string) {
    return commit(signIn(read(), email, password));
  },
  signOut() {
    write({ ...read(), sessionUserId: null });
  },
  register(eventId: string) {
    const state = read();
    return commit(
      registerForEvent(state, state.sessionUserId ?? "", eventId, new Date(), crypto.randomUUID()),
    );
  },
  cancel(eventId: string) {
    const state = read();
    return commit(cancelRegistration(state, state.sessionUserId ?? "", eventId));
  },
  saveEvent(event: Omit<CampusEvent, "id"> & { id?: string }) {
    return commit(saveEvent(read(), { ...event, id: event.id ?? crypto.randomUUID() }));
  },
  deleteEvent(eventId: string) {
    return commit(deleteEvent(read(), eventId));
  },
};
