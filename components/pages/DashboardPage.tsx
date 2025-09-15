
import React, { useState, useCallback, useEffect } from 'react';
import type { TimetableResponse, TimetableData, Classroom, Batch, Subject, Faculty } from '../../types';
import { UserRole } from '../../types';
import { generateTimetable } from '../../services/geminiService';
import LoadingSpinner from '../LoadingSpinner';

interface DashboardPageProps {
  onGenerationComplete: (result: TimetableResponse) => void;
  userRole: UserRole;
}

const loadingMessages = [
    "Initializing AI scheduling core...",
    "Analyzing classroom and batch constraints...",
    "Mapping subjects to faculty expertise...",
    "Optimizing faculty availability and preferences...",
    "Resolving potential time slot conflicts...",
    "Assembling initial timetable drafts...",
    "Finalizing and polishing schedule options...",
    "Almost there! Just a few more calculations."
];

const DashboardPage: React.FC<DashboardPageProps> = ({ onGenerationComplete, userRole }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);

  const [classrooms, setClassrooms] = useState('CR1 (Cap: 60), CR2 (Cap: 60), Lab A (Cap: 30)');
  const [batches, setBatches] = useState('CS A (Dept: CSE; Str: 60), ECE B (Dept: ECE; Str: 55)');
  const [subjects, setSubjects] = useState('Data Structures (Credits: 4; Cpw: 3), Digital Logic (Credits: 3; Cpw: 2)');
  const [faculties, setFaculties] = useState('Dr. Smith (Exp: CS, AI; Avail: Mon-Thu), Prof. Jones (Exp: ECE; Avail: All)');
  const [constraints, setConstraints] = useState('Dr. Smith is unavailable on Friday. ECE classes cannot be on Wednesday afternoons.');
  
  useEffect(() => {
    if (isLoading) {
        let messageIndex = 0;
        const intervalId = setInterval(() => {
            messageIndex = (messageIndex + 1) % loadingMessages.length;
            setLoadingMessage(loadingMessages[messageIndex]);
        }, 3000); // Change message every 3 seconds

        return () => clearInterval(intervalId);
    }
  }, [isLoading]);

  const parseInputString = <T extends {}>(input: string, mapping: Record<string, string>, idPrefix: string): T[] => {
    const entries = input.match(/[^,]+\(.+?\)|[^,]+/g) || [];
    
    return entries.map((entry, index) => {
      const baseObject: { [key: string]: any } = { id: `${idPrefix}-${index}` };
      
      const match = entry.trim().match(/(.+?)\s\((.+?)\)/);
      
      if (match) {
        baseObject.name = match[1].trim();
        const details = match[2].split(';').map(d => d.trim());
        
        details.forEach(detail => {
          const parts = detail.split(':');
          if (parts.length === 2) {
            const keyAbbr = parts[0].trim().toLowerCase();
            const value = parts[1].trim();
            const fullKey = mapping[keyAbbr];
            
            if (fullKey) {
              if (fullKey === 'expertise') {
                baseObject[fullKey] = value.split(',').map(s => s.trim());
              } else if (!isNaN(Number(value))) {
                baseObject[fullKey] = Number(value);
              } else {
                baseObject[fullKey] = value;
              }
            }
          }
        });
      } else {
        baseObject.name = entry.trim();
      }
      
      return baseObject as T;
    });
  };

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const classroomData = parseInputString<Classroom>(classrooms, { cap: 'capacity' }, 'class');
      const batchData = parseInputString<Batch>(batches, { dept: 'department', str: 'strength' }, 'batch');
      const subjectData = parseInputString<Subject>(subjects, { credits: 'credits', cpw: 'classesPerWeek' }, 'subj');
      const facultyData = parseInputString<Faculty>(faculties, { exp: 'expertise', avail: 'availability' }, 'fac');

      const timetableData: TimetableData = {
        classrooms: classroomData,
        batches: batchData,
        subjects: subjectData,
        faculties: facultyData,
        constraints: constraints.split('.').map(c => c.trim()).filter(Boolean),
      };
      
      const result = await generateTimetable(timetableData);
      onGenerationComplete(result);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [classrooms, batches, subjects, faculties, constraints, onGenerationComplete]);

  if (isLoading) {
    return (
        <div className="text-center p-10 bg-white rounded-lg shadow-md">
            <LoadingSpinner message={loadingMessage} />
            <p className="mt-4 text-gray-600">This is a complex task that requires careful planning. Thank you for your patience.</p>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Timetable Dashboard</h1>
        <p className="mt-2 text-lg text-gray-600">Input your institution's data to generate an optimized timetable.</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Resources</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700">Classrooms (e.g., CR1 (Cap: 60))</label>
            <textarea value={classrooms} onChange={(e) => setClassrooms(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent sm:text-sm transition-colors" placeholder="e.g., CR1 (Cap: 60), Lab A (Cap: 30)"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Student Batches (e.g., CS A (Dept: CSE; Str: 60))</label>
            <textarea value={batches} onChange={(e) => setBatches(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent sm:text-sm transition-colors" placeholder="e.g., CS A (Dept: CSE; Str: 60)"></textarea>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Academics</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700">Subjects (e.g., Maths (Credits: 4; Cpw: 3))</label>
            <textarea value={subjects} onChange={(e) => setSubjects(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent sm:text-sm transition-colors" placeholder="e.g., Data Structures (Credits: 4; Cpw: 3)"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Faculties (e.g., Dr. Smith (Exp: CS; Avail: Mon-Thu))</label>
            <textarea value={faculties} onChange={(e) => setFaculties(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent sm:text-sm transition-colors" placeholder="e.g., Dr. Smith (Exp: CS; Avail: Mon-Thu)"></textarea>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Constraints & Rules</h2>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Add any specific constraints. Separate with periods.</label>
          <textarea value={constraints} onChange={(e) => setConstraints(e.target.value)} rows={4} className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent sm:text-sm transition-colors" placeholder="e.g., Dr. Smith is unavailable on Friday."></textarea>
        </div>
      </div>

      <div className="text-center pt-4">
        {userRole === UserRole.Principal ? (
          <button
            onClick={handleGenerate}
            className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform transform hover:scale-105"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
            </svg>
            Generate Timetable
          </button>
        ) : (
           <p className="text-gray-600">You are logged in as Faculty. Timetable generation is restricted to Principals.</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
