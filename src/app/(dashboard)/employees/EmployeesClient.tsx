'use client';

import { useState } from 'react';
import { UsersRound, Search, BadgeCheck, Clock } from 'lucide-react';

export default function EmployeesClient({ employees }: { employees: any[] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (emp.profile?.employee_id && emp.profile.employee_id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-neutral-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <UsersRound className="text-emerald-500 w-8 h-8" /> 
            Employee Records
          </h1>
          <p className="text-sm text-neutral-400 mt-1">View official employee ID cards and registry data.</p>
        </div>
        
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search employees or IDs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-neutral-500"
          />
        </div>
      </div>

      {employees.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-12 text-center flex flex-col items-center">
          <div className="size-16 bg-neutral-800/50 rounded-full flex items-center justify-center mb-4">
            <UsersRound className="w-8 h-8 text-neutral-500" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No Employees Found</h3>
          <p className="text-neutral-400 max-w-sm">There are no user accounts with the "Employee" role in the system. Create one in User Management to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredEmployees.map((emp) => (
            <div key={emp.user_id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-neutral-700 transition-all duration-300 group">
              <div className="p-5 border-b border-neutral-800/50 flex flex-col items-center relative">
                <div className="absolute top-3 right-3">
                  {emp.status === 'active' ? (
                    <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase font-bold text-neutral-500 bg-neutral-800 px-2 py-1 rounded-md">
                      {emp.status}
                    </span>
                  )}
                </div>

                <div className="w-24 h-24 rounded-full border-4 border-neutral-800 overflow-hidden bg-neutral-800 mb-4 shadow-xl shrink-0">
                  {emp.profile?.profile_photo ? (
                    <img 
                      src={emp.profile.profile_photo} 
                      alt={emp.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-neutral-500">
                      <UsersRound className="w-8 h-8" />
                    </div>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-white text-center leading-tight">{emp.name}</h3>
                <p className="text-xs text-neutral-400 mt-1 mb-3">{emp.email}</p>

                {emp.profile?.employee_id ? (
                  <div className="flex items-center gap-1.5 text-sm font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                    <BadgeCheck className="w-4 h-4 text-emerald-500" />
                    {emp.profile.employee_id}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Pending ID Card Setup
                  </div>
                )}
              </div>

              <div className="p-4 bg-neutral-900/50 flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-500 font-medium">Date of Birth</span>
                  <span className="text-neutral-300">{emp.profile?.date_of_birth ? emp.profile.date_of_birth : '—'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-500 font-medium">System Role</span>
                  <span className="text-neutral-300 font-medium">{emp.role_name}</span>
                </div>
                <div className="flex justify-between items-start text-xs border-t border-neutral-800 pt-3">
                  <span className="text-neutral-500 font-medium shrink-0 w-20">Address</span>
                  <span className="text-neutral-300 text-right leading-tight max-w-[150px] truncate">{emp.profile?.address ? emp.profile.address : '—'}</span>
                </div>
              </div>
            </div>
          ))}

          {filteredEmployees.length === 0 && employees.length > 0 && (
            <div className="col-span-full p-8 text-center border-2 border-dashed border-neutral-800 rounded-xl">
              <p className="text-neutral-500 mb-2">No employees match your search.</p>
              <button 
                onClick={() => setSearchTerm('')} 
                className="text-emerald-500 text-sm hover:underline font-medium"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
