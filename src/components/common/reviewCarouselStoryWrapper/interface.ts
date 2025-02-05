import type { MutableRefObject } from 'react';

export type TProps = {
	nonCustomerName?: string;
	rating?: number;
	content?: string | null;
	reviewerImageUrl?: string | null;
	reviewTime?: number;
	reviewMedias?: { url: string }[];
	reviewStoryRef?: MutableRefObject<TReviewStoryRef | null>;
	nonCustomerCountryCode?: string | null;
	nonCustomerCountryName?: string | null;
};

export type TReviewStoryRef = {
	showStory: (index: number, rating?: number) => void;
};
