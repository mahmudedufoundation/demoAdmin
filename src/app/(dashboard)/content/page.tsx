import { getContent } from './actions';
import ContentClient from './ContentClient';

export default async function ContentPage() {
  const { data: contentDocs, error } = await getContent();

  if (error) {
    return <div className="p-8 text-red-500">Error loading content: {error}</div>;
  }

  return <ContentClient contentDocs={contentDocs || []} />;
}
