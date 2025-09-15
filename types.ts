
export enum Page {
  Home = 'Home',
  Dashboard = 'Dashboard',
  Results = 'Results',
  Contact = 'Contact',
  Login = 'Login',
}

export enum UserRole {
  Principal = 'Principal',
  Faculty = 'Faculty',
}

export interface Classroom {
  id: string;
  name: string;
  capacity: number;
}

export interface Batch {
  id: string;
  name: string;
  strength: number;
  department: string;
}

export interface Subject {
  id: string;
  name: string;
  credits: number;
  classesPerWeek: number;
}

export interface Faculty {
  id: string;
  name: string;
  expertise: string[];
  availability: string;
}

export interface TimetableSlot {
  day: string;
  time: string;
  batch: string;
  subject: string;
  faculty: string;
  classroom: string;
}

export interface TimetableResponse {
  timetableOptions: TimetableSlot[][];
  suggestions: string[];
}

export interface TimetableData {
    classrooms: Classroom[];
    batches: Batch[];
    subjects: Subject[];
    faculties: Faculty[];
    constraints: string[];
}
