import type { InferGetServerSidePropsType } from 'next';
import { GeoPage } from '@/src/components/GeoPage';
import { getGeoProps } from '@/src/data/geoProps';

export const getServerSideProps = getGeoProps;

export default function CountryPage(props: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return <GeoPage {...props} />;
}
