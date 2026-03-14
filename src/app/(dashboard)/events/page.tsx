import { getEvents } from './actions';
import EventsClient from './EventsClient';

export default async function EventsPage() {
  const { data: events, error } = await getEvents();
  
  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading events: {error}</div>;
  }

  return <EventsClient events={events || []} />;
}
