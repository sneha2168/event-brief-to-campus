import { describe, expect, it } from "vitest";
import {
  cancelRegistration,
  deleteEvent,
  filterEvents,
  registerForEvent,
  saveEvent,
  seatsLeft,
  signUpStudent,
  type CampusEvent,
  type CampusState,
} from "@/lib/campus-logic";

const now = new Date("2027-01-01T12:00:00");

const event = (over: Partial<CampusEvent>): CampusEvent => ({
  id: "e1",
  title: "Hackathon",
  description: "Build things",
  category: "Technology",
  date: "2027-02-01",
  time: "10:00",
  venue: "Lab",
  organizer: "CS Society",
  capacity: 2,
  ...over,
});

const user = (id: string, role: "student" | "admin" = "student") => ({
  id,
  name: id,
  email: `${id}@campus.edu`,
  password: "secret1",
  role,
  studentId: "S1",
  department: "CS",
});

const base = (over: Partial<CampusState> = {}): CampusState => ({
  events: [event({}), event({ id: "old", title: "Old Mixer", category: "Social", date: "2026-12-01" })],
  registrations: [],
  users: [user("s1"), user("s2"), user("s3"), user("admin", "admin")],
  sessionUserId: null,
  ...over,
});

function must(result: ReturnType<typeof registerForEvent>): CampusState {
  if (!result.ok) throw new Error(result.error);
  return result.state;
}

describe("student registration", () => {
  it("registers a student and uses up a seat", () => {
    const state = must(registerForEvent(base(), "s1", "e1", now, "r1"));
    expect(state.registrations).toHaveLength(1);
    expect(seatsLeft(state, event({}))).toBe(1);
  });

  it("refuses a second registration for the same event", () => {
    const state = must(registerForEvent(base(), "s1", "e1", now, "r1"));
    expect(registerForEvent(state, "s1", "e1", now, "r2").ok).toBe(false);
  });

  it("refuses registration once the event is full", () => {
    let state = must(registerForEvent(base(), "s1", "e1", now, "r1"));
    state = must(registerForEvent(state, "s2", "e1", now, "r2"));
    expect(registerForEvent(state, "s3", "e1", now, "r3")).toEqual({
      ok: false,
      error: "This event is full.",
    });
  });

  it("refuses registration for an event that already happened", () => {
    expect(registerForEvent(base(), "s1", "old", now, "r1").ok).toBe(false);
  });

  it("refuses registration by an administrator", () => {
    expect(registerForEvent(base(), "admin", "e1", now, "r1").ok).toBe(false);
  });

  it("cancelling frees the seat", () => {
    const registered = must(registerForEvent(base(), "s1", "e1", now, "r1"));
    const state = must(cancelRegistration(registered, "s1", "e1"));
    expect(seatsLeft(state, event({}))).toBe(2);
  });
});

describe("event management", () => {
  it("only an administrator can add, edit or delete events", () => {
    const asStudent = base({ sessionUserId: "s1" });
    expect(saveEvent(asStudent, event({ id: "new" })).ok).toBe(false);
    expect(deleteEvent(asStudent, "e1").ok).toBe(false);
    const asAdmin = base({ sessionUserId: "admin" });
    expect(must(saveEvent(asAdmin, event({ id: "new" }))).events).toHaveLength(3);
    expect(must(saveEvent(asAdmin, event({ title: "Renamed" }))).events[0]?.title).toBe("Renamed");
  });

  it("deleting an event also removes its registrations", () => {
    const registered = must(registerForEvent(base({ sessionUserId: "admin" }), "s1", "e1", now, "r1"));
    const state = must(deleteEvent(registered, "e1"));
    expect(state.events.map((e) => e.id)).toEqual(["old"]);
    expect(state.registrations).toEqual([]);
  });

  it("capacity cannot drop below the number already registered", () => {
    let state = must(registerForEvent(base({ sessionUserId: "admin" }), "s1", "e1", now, "r1"));
    state = must(registerForEvent(state, "s2", "e1", now, "r2"));
    expect(saveEvent(state, event({ capacity: 1 })).ok).toBe(false);
  });
});

describe("accounts", () => {
  it("refuses a second account with the same email", () => {
    const result = signUpStudent(
      base(),
      { name: "Dup", email: "S1@campus.edu", password: "secret1", studentId: "X", department: "CS" },
      "u9",
    );
    expect(result.ok).toBe(false);
  });
});

describe("search and filtering", () => {
  const events = base().events;
  it("searches by text, case-insensitively", () => {
    expect(filterEvents(events, { q: "hack" }, now).map((e) => e.id)).toEqual(["e1"]);
  });
  it("filters by category", () => {
    expect(filterEvents(events, { category: "Social" }, now).map((e) => e.id)).toEqual(["old"]);
  });
  it("filters upcoming and past events", () => {
    expect(filterEvents(events, { when: "upcoming" }, now).map((e) => e.id)).toEqual(["e1"]);
    expect(filterEvents(events, { when: "past" }, now).map((e) => e.id)).toEqual(["old"]);
  });
});
