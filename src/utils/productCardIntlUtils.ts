import type { TIntlAdapter } from 'I18n/types';

type TGetIntlProductCardLabelsOptions = {
	includePriceVariesByGroupSize?: boolean;
	includeSeeMore?: boolean;
};

export const getIntlProductCardLabels = (
	intl: TIntlAdapter,
	options?: TGetIntlProductCardLabelsOptions,
) => {
	const labels = {
		new: intl.t('CMN_NEW'),
		from: intl.t('FROM'),
		offPercentage: intl.t('OFF_PERCENT'),
		cashbackText: intl.t('PRODUCT_CARD.CASHBACK'),
	};

	return {
		...labels,
		...(options?.includePriceVariesByGroupSize
			? {
					priceVariesByGroupSize: intl.t(
						'PRICE_VARIES_BY_GROUP_SIZE',
					),
			  }
			: {}),
		...(options?.includeSeeMore
			? {
					seeMore: intl.t('SEE_MORE'),
			  }
			: {}),
	};
};
