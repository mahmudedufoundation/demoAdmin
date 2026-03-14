import { getProjects } from './actions';
import ProjectsClient from './ProjectsClient';

export default async function ProjectsPage() {
  const { data: projects, error } = await getProjects();
  
  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading projects: {error}</div>;
  }

  return <ProjectsClient projects={projects || []} />;
}
