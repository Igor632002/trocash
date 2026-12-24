import { getLocalizedMetadata } from "@/lib/seo";

export const metadata = {
  title: 'Swap items and services in the Algarve | troCASH',
  description: 'Find items and services to exchange in Faro, Lagos, Portimão and other Algarve towns. Connect with the local community and exchange without money.',
  keywords: ['swap','exchange','Algarve','community','troCASH','local trade'],
  ...getLocalizedMetadata("/", "en"),
};

export default function EnLayout({ children }) {
  return <>{children}</>;
}