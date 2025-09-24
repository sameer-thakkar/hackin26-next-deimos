import type { MediaType, TMedia } from 'Zustand/entityTypes/generics';

export type TPersona = {
	id: number;
	name: string;
	displayName: string;
	heading: string;
	metaTitle?: string;
	metaDescription?: string;
	subtext?: string;
	noIndex?: boolean;
	canonicalUrl?: string | null;
	urlSlugs: Record<string, string>;
	image: TMedia<MediaType.IMAGE>;
};
