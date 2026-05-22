import {
	BRAND_POS_ANIMATION,
	type TBrandPosItem,
} from '@headout/espeon/components/BrandPosition';

import type { TIntlAdapter } from 'I18n/types';

export const getBrandPositionCards = (
	intl: Pick<TIntlAdapter, 't'>,
): TBrandPosItem[] => [
	{
		animationVariant: BRAND_POS_ANIMATION.CURATION,
		title: intl.t('BRAND_POSITION.CURATION_TITLE'),
		description: intl.t('BRAND_POSITION.CURATION_DESCRIPTION'),
	},
	{
		animationVariant: BRAND_POS_ANIMATION.AVAILABILITY,
		title: intl.t('BRAND_POSITION.AVAILABILITY_TITLE'),
		description: intl.t('BRAND_POSITION.AVAILABILITY_DESCRIPTION'),
	},
	{
		animationVariant: BRAND_POS_ANIMATION.BEST_PRICES,
		title: intl.t('BRAND_POSITION.BEST_PRICES_TITLE'),
		description: intl.t('BRAND_POSITION.BEST_PRICES_DESCRIPTION'),
	},
	{
		animationVariant: BRAND_POS_ANIMATION.PROMISE,
		title: intl.t('BRAND_POSITION.PROMISE_TITLE'),
		description: intl.t('BRAND_POSITION.PROMISE_DESCRIPTION'),
	},
];
