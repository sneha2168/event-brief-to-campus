import type { CampusState } from "./campus-logic";

// Sample data shown the first time the app is opened in a browser.
export const seedState: CampusState = {
  sessionUserId: null,
  users: [
    {
      id: "user-admin",
      name: "Campus Admin",
      email: "admin@campus.edu",
      password: "admin123",
      role: "admin",
      studentId: "",
      department: "Student Affairs",
    },
    {
      id: "user-student",
      name: "Riya Sen",
      email: "student@campus.edu",
      password: "student123",
      role: "student",
      studentId: "CS2023041",
      department: "Computer Science",
    },
  ],
  registrations: [
    { id: "reg-1", eventId: "evt-hackathon", userId: "user-student", createdAt: "2026-12-10T09:00:00.000Z" },
    { id: "reg-2", eventId: "evt-freshers", userId: "user-student", createdAt: "2026-11-28T09:00:00.000Z" },
  ],
  events: [
    {
      id: "evt-freshers",
      title: "Winter Freshers' Mixer",
      description:
        "An easy evening to meet people from other departments. Board games, music and hot chai in the student lounge.",
      category: "Social",
      date: "2026-12-05",
      time: "17:30",
      venue: "Student Lounge, Block A",
      organizer: "Student Council",
      capacity: 120,
    },
    {
      id: "evt-hackathon",
      title: "CodeSprint 24-Hour Hackathon",
      description:
        "Form a team of up to four and build something useful for campus life in 24 hours. Mentors are on hand through the night, and meals are provided.",
      category: "Technology",
      date: "2027-01-16",
      time: "09:00",
      venue: "Innovation Lab, Block C",
      organizer: "Computer Science Society",
      capacity: 80,
    },
    {
      id: "evt-resume",
      title: "Résumé Clinic",
      description:
        "Bring a printed résumé and get one-to-one feedback from the placement cell. Slots are fifteen minutes each.",
      category: "Career",
      date: "2027-01-08",
      time: "14:00",
      venue: "Placement Cell, Admin Block",
      organizer: "Placement Cell",
      capacity: 2,
    },
    {
      id: "evt-cricket",
      title: "Inter-Department Cricket Final",
      description:
        "The season decider. Come cheer for your department, or sign up as a volunteer scorer at the gate.",
      category: "Sports",
      date: "2027-01-23",
      time: "15:30",
      venue: "Main Sports Ground",
      organizer: "Sports Committee",
      capacity: 300,
    },
    {
      id: "evt-photo",
      title: "Street Photography Walk",
      description:
        "A guided two-hour walk around the old quarter with tips on light, framing and editing on your phone.",
      category: "Workshop",
      date: "2027-01-30",
      time: "07:00",
      venue: "Meet at Main Gate",
      organizer: "Photography Club",
      capacity: 25,
    },
    {
      id: "evt-ai",
      title: "Guest Lecture: Machine Learning in Healthcare",
      description:
        "A practical look at how hospitals use prediction models today, followed by an open question session.",
      category: "Technology",
      date: "2027-02-04",
      time: "11:00",
      venue: "Seminar Hall 2",
      organizer: "Department of Computer Science",
      capacity: 150,
    },
    {
      id: "evt-fest",
      title: "Rangmanch Cultural Night",
      description:
        "Dance, theatre and live bands from every department in one evening. Doors open thirty minutes early.",
      category: "Cultural",
      date: "2027-02-13",
      time: "18:00",
      venue: "Open Air Theatre",
      organizer: "Cultural Committee",
      capacity: 500,
    },
    {
      id: "evt-speaking",
      title: "Public Speaking Workshop",
      description:
        "Short exercises to help you structure a talk and stay calm in front of a room. Everyone speaks at least once.",
      category: "Workshop",
      date: "2027-02-20",
      time: "10:00",
      venue: "Room 204, Block B",
      organizer: "Debating Society",
      capacity: 30,
    },
    {
      id: "evt-fair",
      title: "Spring Internship Fair",
      description:
        "Meet recruiters offering summer internships across engineering, design and business. Carry copies of your résumé.",
      category: "Career",
      date: "2027-03-06",
      time: "10:00",
      venue: "Central Auditorium",
      organizer: "Placement Cell",
      capacity: 400,
    },
  ],
};
