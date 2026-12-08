import { createContext } from 'react';
import type { NavCountry } from '@/src/data/content';

/** Меню «География» из Supabase: страница кладёт его в props.geoNav, _app раздаёт шапке. */
export const GeoNavContext = createContext<NavCountry[]>([]);
