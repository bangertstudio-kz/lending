'use strict';

import { SeoHead } from '@/src/components/SeoHead';
import { Header } from '../src/components/Header';
import { Hero } from '../src/components/Hero';
import { CaseStudies } from '../src/components/CaseStudies';
import { Partners } from '../src/components/Partners';
import { Services } from '../src/components/Services';
import { Faq } from '../src/components/Faq';
import { ContactForm } from '../src/components/ContactForm';
import { Footer } from '../src/components/Footer';
import { MobileScrollButton } from '../src/components/MobileScrollButton';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { getCases, getGeoNav, getPartners, REVALIDATE, type Case, type NavCountry, type Partner } from '@/src/data/content';

export default function Home({ cases, partners }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <>
      <SeoHead page="home" path="/" includeFaq={true} />
      <div className="relative min-h-screen bg-bg">
        <Header />
        <main className="relative">
          <Hero projectCount={cases.length} />
          <Partners partners={partners} />
          <CaseStudies cases={cases} />
          <Services />
          <Faq />
          <ContactForm />
        </main>
        <Footer />
        <MobileScrollButton />
      </div>
    </>
  );
}


export const getStaticProps: GetStaticProps<{ cases: Case[]; partners: Partner[]; geoNav: NavCountry[] }> = async ({ locale }) => {
  const [cases, partners, geoNav] = await Promise.all([getCases(locale), getPartners(locale), getGeoNav(locale)]);
  return { props: { cases, partners, geoNav }, revalidate: REVALIDATE };
};