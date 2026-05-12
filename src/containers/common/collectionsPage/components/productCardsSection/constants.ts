import type { TIntlAdapter } from 'I18n/types';

/**
 * Static labels configuration for product cards
 */
export const getProductCardLabels = (intl: TIntlAdapter) => {
	return {
		mainCta: intl.t('CBB_CHECK_AVAIL'),
		highlightsMoreDetails: intl.t(
			'COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS',
		),
		ratingsNew: intl.t('CMN_NEW'),
		pricing: {
			from: intl.t('FROM'),
			offPercentage: intl.t('HOHO.OFF_PERCENT'),
			cashbackText: intl.t('GET_CASHBACK'),
		},
		more: intl.t('MORE'),
		yourPick: intl.t('PRODUCT_CARD.YOUR_PICK'),
		descriptors: {
			FREE_CANCELLATION: intl.t('PPD_FREE_CANCEL'),
			BOOK_NOW_PAY_LATER: intl.t(
				'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER',
			),
			EXTENDED_VALIDITY: intl.t('PPD_VALIDITY'),
			DURATION: intl.t('DURATION'),
			FLEXIBLE_DURATION: intl.t('PPD_FLEXIBLE_DURATION'),
			FLEXIBLE_DURATION_LABEL: intl.t('FLEXIBLE_DURATION'),
			AUDIO_GUIDE: intl.t('PPD_AUDIO_GUIDE'),
			GUIDED_TOUR: intl.t('PPD_GUIDED_TOUR'),
			TRANSFERS: intl.t('PPD_RETURN_TRANSFERS'),
			HOTEL_PICKUP: intl.t('PPD_HOTEL_PICKUP'),
			MEALS_INCLUDED: intl.t('PPD_MEALS_INCLUDED'),
		},
		longDescriptorTexts: {
			FREE_CANCELLATION_HOURS: intl.t(
				'FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_HOURS',
			),
			FREE_CANCELLATION_DAYS: intl.t(
				'FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_DAYS',
			),
			EXTENDED_VALIDITY: intl.t('PPD_EXTENDED_VALIDITY'),
			FLEXIBLE_DURATION: intl.t('PPD_FLEXIBLE_DURATION_SUBTEXT'),
			BOOK_NOW_PAY_LATER_SUBTEXT: intl.t(
				'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER_DESCRIPTOR_SUBTEXT',
			),
		},
	};
};

export const PRODUCT_CARDS_FETCH_LIMIT = 9;
export const EAGER_CARD_COUNT = 2;
