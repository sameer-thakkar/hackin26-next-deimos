import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import {
	PinnedReviewsSection,
	PinnedReviewsSkeleton,
} from '@headout/espeon/components/ReviewsSection';
import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import Conditional from 'Components/common/conditional';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import {
	getPinnedReviewsCardTrackingContext,
	getPinnedReviewsTrackingContext,
} from 'Utils/analytics';
import {
	evaluatePinnedReviewStoreKey,
	getPinnedReviewsConfig,
	getReviewsFromStore,
} from 'Utils/reviewUtils';
import { isBot as selectIsBot } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchPinnedReviewsByTgid } from 'Thunks/review';
import type { TReviewState } from 'ReduxTypes/review';

import type { TProductPinnedReviewsSectionProps } from './types';

export const ProductPinnedReviewsSection = ({
	id,
	isMobile = false,
	lang,
	onSeeMoreClick,
	product,
	rating,
	ratingsCount,
	sectionId,
	shouldRender = true,
	topSpacerHeight,
}: TProductPinnedReviewsSectionProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const isBotRequest = useAppSelector(selectIsBot);
	const pinnedReviews = useAppSelector(state =>
		getReviewsFromStore(state?.reviewStore, id, 'pinned', lang),
	);
	const pinnedReviewsConfig = useAppSelector(state =>
		getPinnedReviewsConfig(state, id, lang),
	);
	const isPinnedReviewsLoading = useAppSelector(state => {
		const reviewStore = state.reviewStore as TReviewState | undefined;
		return reviewStore?.status?.isFetching?.byTgIdAndFilter?.[
			evaluatePinnedReviewStoreKey(id, lang)
		];
	});

	const { loading } = useFetchQuery(
		[id, lang],
		() =>
			Promise.resolve(
				dispatch(fetchPinnedReviewsByTgid({ tgId: id, lang })),
			),
		{
			enabled:
				!isBotRequest &&
				Boolean(id) &&
				(pinnedReviews === undefined ||
					pinnedReviewsConfig === undefined),
		},
	);
	const shouldShowPinnedReviewsLoader =
		!isBotRequest &&
		(loading ||
			isPinnedReviewsLoading ||
			pinnedReviews === undefined ||
			pinnedReviewsConfig === undefined);

	const pinnedReviewsLabels = useMemo(
		() => ({
			REVIEWS_SECTION: {
				...intl.getMessage<Record<string, unknown>>('REVIEWS_SECTION'),
				SEE_MORE_BUTTON_TEXT: intl.getMessage<string>(
					'REVIEWS_SECTION.SEE_MORE_BUTTON_TEXT',
				),
			},
			REVIEW_CARD: {
				MODAL_TITLE: intl.getMessage<string>(
					'REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE',
				),
				VERIFIED_PARTNER_REVIEW: intl.getMessage<string>(
					'REVIEWS_SECTION.VERIFIED_REVIEW',
				),
				VERIFIED_BOOKING: intl.getMessage<string>(
					'REVIEWS_SECTION.TRUST_VB_TAG',
				),
				X_MORE: intl.getMessage<string>('PARTNER_INFO.X_MORE'),
				READ_MORE: intl.getMessage<string>('READ_MORE'),
				READ_LESS: intl.getMessage<string>('SEE_LESS'),
				REVIEW_LOC: {
					VIEW_ORIGINAL: intl.getMessage<string>(
						'REVIEW_LOC.VIEW_ORIGINAL',
					),
					VIEW_ORIGINAL_NO_LANG: intl.getMessage<string>(
						'REVIEW_LOC.VIEW_ORIGINAL_NO_LANG',
					),
					TRANSLATE: intl.getMessage<string>('REVIEW_LOC.TRANSLATE'),
					LANGUAGES: {
						EN: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.EN'),
						ES: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.ES'),
						FR: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.FR'),
						IT: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.IT'),
						DE: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.DE'),
						PT: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.PT'),
						NL: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.NL'),
					},
				},
			},
			formatString: intl.formatString,
		}),
		[intl],
	);

	if (shouldShowPinnedReviewsLoader) {
		return (
			<Box as='div' id={sectionId}>
				<Conditional if={isMobile}>
					<Box height='24px' />
				</Conditional>
				<Conditional if={!isMobile && topSpacerHeight}>
					<Box height={topSpacerHeight} />
				</Conditional>
				<PinnedReviewsSkeleton isMobile={isMobile} visible />
			</Box>
		);
	}

	const { exposeLoadMore = false, exposePinnedReviews = false } =
		pinnedReviewsConfig ?? {};
	const shouldShowPinnedReviews =
		pinnedReviews != null && exposePinnedReviews && shouldRender;

	if (!shouldShowPinnedReviews) {
		return null;
	}

	return (
		<Box id={sectionId}>
			<Conditional if={isMobile}>
				<Box height='24px' />
			</Conditional>
			<Conditional if={!isMobile && topSpacerHeight}>
				<Box height={topSpacerHeight} />
			</Conditional>
			<PinnedReviewsSection
				reviews={pinnedReviews || []}
				isMobile={isMobile}
				strings={pinnedReviewsLabels}
				shouldFocusProductCardOnCTAClick
				lang={lang as TSupportedLanguageCode}
				onCTAClick={() => {}}
				trackingContext={getPinnedReviewsTrackingContext({
					product,
				})}
				rating={rating ?? 0}
				ratingsCount={ratingsCount ?? 0}
				{...(exposeLoadMore && onSeeMoreClick
					? {
							onSeeMoreClick,
					  }
					: {})}
				reviewCardTrackingContext={getPinnedReviewsCardTrackingContext()}
			/>
		</Box>
	);
};
