import type { ComponentProps } from 'react';
import { getLocalisedReviews, getReviewsStrings } from 'Lib/guarantee/utils';

import type { GuaranteeTemplate } from '@headout/espeon/components/GuaranteeTemplate';

import { intlAdapter } from 'I18n/intlAdapter';
import { getMessageByPath } from 'I18n/messageUtils';
import type { TIntlAdapter, TIntlMessages } from 'I18n/types';

type TGuaranteeTemplateReviewsData = NonNullable<
	ComponentProps<typeof GuaranteeTemplate>['reviewsData']
>;

export type TGuaranteeTemplateStrings = ComponentProps<
	typeof GuaranteeTemplate
>['strings'];

const cloneGuaranteeTemplateStrings = (
	guaranteePage: TGuaranteeTemplateStrings,
): TGuaranteeTemplateStrings => {
	return {
		HERO: {
			PRIMARY_HEADING: guaranteePage.HERO.PRIMARY_HEADING,
			SCROLL_TO_VIEW: guaranteePage.HERO.SCROLL_TO_VIEW,
			PROMO_TITLE: guaranteePage.HERO.PROMO_TITLE,
			PROMO_DESCRIPTION: guaranteePage.HERO.PROMO_DESCRIPTION,
		},
		CARDS: guaranteePage.CARDS.map(card => ({
			TITLE_PREFIX: card.TITLE_PREFIX,
			TITLE_HIGHLIGHT: card.TITLE_HIGHLIGHT,
			TITLE_SUFFIX: card.TITLE_SUFFIX,
			POINTS: [...card.POINTS],
		})),
		FAQ: {
			TITLE: guaranteePage.FAQ.TITLE,
			ITEMS: guaranteePage.FAQ.ITEMS.map(item => {
				if ('ANSWER' in item) {
					return {
						...item,
					};
				}

				return {
					...item,
					SECTIONS: item.SECTIONS.map(section => ({
						...section,
					})),
				};
			}),
		},
	};
};

export const getGuaranteeTemplateStringsFromMessages = (
	messages: TIntlMessages,
): TGuaranteeTemplateStrings =>
	cloneGuaranteeTemplateStrings(
		getMessageByPath<TGuaranteeTemplateStrings>(messages, 'GUARANTEE_PAGE'),
	);

export const getGuaranteeTemplateStrings = ({
	messages,
}: {
	messages: TIntlMessages;
}): TGuaranteeTemplateStrings =>
	cloneGuaranteeTemplateStrings(
		intlAdapter({ messages }).getMessage<TGuaranteeTemplateStrings>(
			'GUARANTEE_PAGE',
		),
	);

export const getGuaranteeReviewsData = (
	intl: TIntlAdapter,
): TGuaranteeTemplateReviewsData => ({
	reviews: getLocalisedReviews(intl),
	strings: getReviewsStrings(intl),
	trackingContext: {},
});
