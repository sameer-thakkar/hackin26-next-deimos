import type { TIntlAdapter } from 'I18n/types';

export type TMastheadSectionProps = {
	collectionId: string;
	onReadMoreClick?: () => void;
	secondaryCityCode?: string;
};

export type TMastheadIntl = Pick<TIntlAdapter, 'formatMessage' | 't'>;

export type TGetBannerBadgesParams = {
	ratingsInfo?: {
		ratingsCount: number;
		averageRating: number;
	};
	isPartner?: boolean;
	lang: string;
	intl: TMastheadIntl;
	showBrandPositionPill?: boolean;
	onBrandPositionClick?: () => void;
};

export type TUseMastheadDataOptions = {
	collectionId: string;
	secondaryCityCode?: string;
	intl: TMastheadIntl;
};
