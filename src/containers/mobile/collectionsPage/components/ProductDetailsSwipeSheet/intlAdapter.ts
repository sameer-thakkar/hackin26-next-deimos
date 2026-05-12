import type { TProductDetailsSwipeSheetProps } from '@headout/espeon/components/ProductDetailsSwipeSheet';

import type { TIntlAdapter } from 'I18n/types';

export const getProductDetailsSwipeSheetLabels = (
	intl: TIntlAdapter,
): TProductDetailsSwipeSheetProps['labels'] => ({
	pricing: {
		from: intl.t('FROM'),
		offPercentage: intl.t('OFF_PERCENT'),
		cashbackText: intl.t('GET_CASHBACK'),
	},
	close: intl.t('CLOSE'),
	highlightsMoreDetails: intl.t(
		'COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS',
	),
	mainCta: intl.t('CBB_CHECK_AVAIL'),
	discount: intl.t('OFF_PERCENT'),
});
