import type { TPersona } from 'ReduxTypes/persona';

export type TGalleryItemProps = {
	persona: Omit<TPersona, 'icon'>;
	lang: string;
	rank: number;
};
