import { getEmployees } from './actions';
import EmployeesClient from './EmployeesClient';

export default async function EmployeesPage() {
  const { data: employees, error } = await getEmployees();

  if (error) {
    return <div className="p-8 text-red-500 bg-neutral-900 border border-neutral-800 rounded-xl">Error loading employees: {error}</div>;
  }

  return <EmployeesClient employees={employees || []} />;
}
