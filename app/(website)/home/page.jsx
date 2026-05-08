import { publicApi } from '@/lib/publicApi';
import HomePageClient from './HomePageClient';

export const metadata = {
  title: 'Restaurant | Fresh Food, Delivered Fast',
  description: 'Order fresh, delicious food from our restaurant. Traditional recipes, modern flavors.',
};

export default async function HomePage() {
  let siteData = null;
  let featuredItems = [];

  try {
    [siteData, { items: featuredItems }] = await Promise.all([
      publicApi.getSite(),
      publicApi.getMenu({ featured: 'true', limit: '8' }),
    ]);
  } catch {
    // Render with empty data if API unavailable
  }

  return <HomePageClient siteData={siteData} featuredItems={featuredItems} />;
}
