
import React, { useState, useMemo } from 'react';
import type { TimetableResponse, TimetableSlot } from '../../types';
import { UserRole } from '../../types';

interface ResultsPageProps {
  result: TimetableResponse;
  userRole: UserRole;
}

const ResultsPage: React.FC<ResultsPageProps> = ({ result, userRole }) => {
  const [view, setView] = useState<'table' | 'calendar'>('calendar');
  const [selectedBatch, setSelectedBatch] = useState<string>('All');
  const [selectedOption, setSelectedOption] = useState<number>(0);

  const activeTimetable = result.timetableOptions[selectedOption] || [];

  const batches = useMemo(() => ['All', ...new Set(activeTimetable.map(slot => slot.batch))], [activeTimetable]);

  const filteredTimetable = useMemo(() => {
    if (selectedBatch === 'All') {
      return activeTimetable;
    }
    return activeTimetable.filter(slot => slot.batch === selectedBatch);
  }, [activeTimetable, selectedBatch]);

  const CalendarView = ({ timetable }: { timetable: TimetableSlot[] }) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = [...new Set(timetable.map(s => s.time))].sort();

    const schedule: { [key: string]: { [key: string]: TimetableSlot[] } } = {};
    days.forEach(day => {
        schedule[day] = {};
        timeSlots.forEach(time => {
            schedule[day][time] = [];
        });
    });

    timetable.forEach(slot => {
        if (schedule[slot.day] && schedule[slot.day][slot.time]) {
            schedule[slot.day][slot.time].push(slot);
        }
    });

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                        {days.map(day => <th key={day} className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{day}</th>)}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {timeSlots.map(time => (
                        <tr key={time}>
                            <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{time}</td>
                            {days.map(day => (
                                <td key={day} className="px-3 py-4 whitespace-normal text-sm text-gray-700 align-top">
                                    {schedule[day] && schedule[day][time] && schedule[day][time].map((slot, index) => (
                                        <div key={index} className={`p-2 rounded-md mb-2 ${slot.subject.toLowerCase().includes('break') ? 'bg-gray-100' : 'bg-green-50 border-l-4 border-green-500'}`}>
                                            <p className="font-semibold">{slot.subject}</p>
                                            <p className="text-xs">{slot.faculty}</p>
                                            <p className="text-xs text-green-700">{slot.classroom}</p>
                                            {selectedBatch === 'All' && <p className="text-xs text-purple-700 font-bold">{slot.batch}</p>}
                                        </div>
                                    ))}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
  };
  
  const TableView = ({ timetable }: { timetable: TimetableSlot[] }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
                <tr>
                    {['Day', 'Time', 'Batch', 'Subject', 'Faculty', 'Classroom'].map(header => (
                        <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                    ))}
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {timetable.map((slot, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{slot.day}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{slot.time}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{slot.batch}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{slot.subject}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{slot.faculty}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{slot.classroom}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Generated Timetable Options</h1>
          <p className="mt-1 text-lg text-gray-600">Review the optimized schedules below. Select an option to view details.</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
           <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Export PDF</button>
           <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Export Excel</button>
        </div>
      </div>

       <div className="flex items-center justify-center space-x-2 border-b-2 border-gray-200 pb-2">
          {result.timetableOptions.map((_, index) => (
            <button
              key={index}
              onClick={() => setSelectedOption(index)}
              className={`px-4 py-2 text-md font-semibold rounded-t-lg transition-colors duration-200 ${
                selectedOption === index
                  ? 'border-green-600 border-b-2 text-green-600'
                  : 'text-gray-500 hover:text-green-600'
              }`}
            >
              Option {index + 1}
            </button>
          ))}
        </div>

      {result.suggestions && result.suggestions.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
               <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700 font-semibold">Suggestions & Unresolved Conflicts</p>
              <ul className="mt-2 text-sm text-yellow-600 list-disc list-inside">
                {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-center border-b pb-4 mb-4 gap-4">
          <div className="flex items-center space-x-2">
              <button onClick={() => setView('calendar')} className={`px-4 py-2 text-sm font-medium rounded-md ${view === 'calendar' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}>Calendar View</button>
              <button onClick={() => setView('table')} className={`px-4 py-2 text-sm font-medium rounded-md ${view === 'table' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}>Table View</button>
          </div>
          <div>
            <label htmlFor="batch-filter" className="sr-only">Filter by Batch</label>
            <select id="batch-filter" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)} className="rounded-md border-gray-300 bg-gray-100 text-gray-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors">
              {batches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>
        
        {filteredTimetable.length > 0 ? (
          view === 'table' ? <TableView timetable={filteredTimetable} /> : <CalendarView timetable={filteredTimetable} />
        ) : (
          <p className="text-center text-gray-500 py-8">No data available for this option.</p>
        )}
      </div>

       {userRole === UserRole.Principal && (
        <div className="mt-8 flex justify-end items-center gap-4 p-4 bg-gray-50 rounded-lg shadow-inner">
            <h3 className="text-lg font-semibold text-gray-800">Principal Actions</h3>
            <button className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100">Request Changes</button>
            <button className="px-6 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700">Approve Timetable</button>
        </div>
      )}

    </div>
  );
};

export default ResultsPage;