import { useCallback, useEffect, useMemo, useState } from 'react';

import { AllReviewsModal } from '@headout/espeon/components/modals/AllReviewsModal';
import type { EReviewRatingFilter } from '@headout/espeon/types';
import { EReviewSortType } from '@headout/espeon/types';

import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/ratingBar';
import { getReviewsSectionLabels } from 'Components/common/reviewSection/intlAdapter';
import type { TProps as TTravelerMediaProps } from 'Components/common/travelerMediaTiles/interface';
import type {
	TDisplayConfig,
	TReviewContentProps,
} from 'Components/desktop/reviewSection/components/EspeonContent/types';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';
import { getTravelerMedia } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';

import { DEFAULT_LANG } from 'Constants/constants';

import EspeonContent from './components/EspeonContent';
import { useEspeonReviews } from './components/EspeonContent/useEspeonReviews';
import { createReviewsMediaFetcher } from './components/EspeonContent/utils';
import type { TReviewSectionProps } from './types';

const ReviewSection = ({
	product,
	collapsed = false,
	showCount: initialShowCount,
	onShowAllClick,
	lang,
	userReviews,
	reviewCountries,
	showPopup = true,
	onlyShowPopup = false,
	handleModalClose,
	showInitialReviewProps = true,
	isPopupOpen,
}: TReviewSectionProps) => {
	const intl = useIntlAdapter();
	const { id } = product;
	const emptyReduxState = useMemo(() => ({}), []);
	const [pageReviewFilter, setPageReviewFilter] =
		useState<EReviewRatingFilter | null>(null);
	const [pageReviewSort, setPageReviewSort] =
		useState<EReviewSortType | null>(EReviewSortType.MostRelevant);
	const [pageMediaFilter, setPageMediaFilter] = useState<boolean>(false);

	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit, displayConfig } = reviewsDetails;
	const {
		exposeLoadMore = true,
		exposeFiltering = true,
		exposeSorting = true,
	}: TDisplayConfig = displayConfig ?? {};

	const [modalOpen, setModalOpen] = useState(false);
	const [shouldAutoFetch, setShouldAutoFetch] = useState(false);

	useEffect(() => {
		if (onlyShowPopup || isPopupOpen) {
			setModalOpen(true);
		}
	}, [onlyShowPopup, isPopupOpen]);

	const ratingBarComps = [];

	const ratingData = {
		5: 0,
		4: 0,
		3: 0,
		2: 0,
		1: 0,
		...ratingsSplit,
	};
	Object.keys(ratingData)
		.reverse()
		.forEach(ratingStr => {
			const rating = Number(ratingStr);
			const count = Number(ratingData[ratingStr]);

			if (rating === 0) {
				return;
			}
			ratingBarComps.push(
				<RatingBar
					key={rating}
					rating={rating}
					count={count}
					totalCount={ratingsCount}
				/>,
			);
		});

	const handleReviewFilterChange = (filter: EReviewRatingFilter | null) => {
		setPageReviewFilter(filter);
	};

	const handleReviewSortChange = (sort: EReviewSortType | null) => {
		setPageReviewSort(sort ?? EReviewSortType.MostRelevant);
	};

	const handleMediaFilterChange = (hasMedia: boolean) => {
		setPageMediaFilter(hasMedia);
	};

	const handleModalOpenChange = (open: boolean) => {
		setModalOpen(open);
		if (!open) {
			setShouldAutoFetch(false);
			if (handleModalClose) {
				handleModalClose();
			}
		}
	};

	// Reuse useEspeonReviews to get reviewsFetcher and trackingContext
	// (same hook EspeonContent uses — avoids duplicating fetch/tracking logic)
	const {
		reviewsFetcher: modalReviewsFetcher,
		trackingContext: modalTrackingContext,
	} = useEspeonReviews({
		product,
		id,
		userReviews,
		reviewCountries,
		language: lang!,
		showPopup,
		collapsed,
		onShowAllClick,
		isMobile: false,
		reduxState: emptyReduxState,
	});

	const reviewsMediaFetcher = useMemo(
		() => createReviewsMediaFetcher({ language: lang, intl }),
		[lang, intl],
	);

	const labels = useMemo(() => getReviewsSectionLabels(intl), [intl]);

	const localizedGetRatingFilterLabel = useMemo(
		() =>
			(index: number, isLocalized = false) =>
				getRatingFilterLabel(index, isLocalized, intl),
		[intl],
	);
	const localizedGetSortTypeLabel = useMemo(
		() => (index: number) => getSortTypeLabel(index, intl),
		[intl],
	);

	// Wrap onShowAllClick to track when modal is opened via "show more reviews" CTA
	const handleShowAllClick = useCallback(() => {
		setShouldAutoFetch(true);
		onShowAllClick?.();
	}, [onShowAllClick]);

	const modalConfig = useMemo(
		() => ({
			isModal: true,
			openModal: () => {
				handleShowAllClick();
				setModalOpen(true);
			},
			shouldAutoFetchOnOpen: shouldAutoFetch,
		}),
		[handleShowAllClick, shouldAutoFetch],
	);

	if (!product) {
		return null;
	}

	const commonReviewContentProps: Omit<
		TReviewContentProps,
		'isPopUp' | 'collapsed'
	> = {
		id,
		userReviews,
		initialShowCount,
		product,
		reviewCountries,
		lang: lang!,
		showPopup,
		onShowAllClick: handleShowAllClick,
	};

	let initialFilters: {
		initialReviewRatingFilter?: EReviewRatingFilter | null;
		initialMediaFilter?: boolean;
		initialReviewSortType?: EReviewSortType | null;
	} = {};
	if (showInitialReviewProps) {
		initialFilters = {
			initialReviewRatingFilter: pageReviewFilter,
			initialMediaFilter: pageMediaFilter,
			initialReviewSortType: pageReviewSort,
		};
	} else {
		initialFilters = {
			initialReviewRatingFilter: null,
			initialMediaFilter: false,
			initialReviewSortType: EReviewSortType.MostRelevant,
		};
	}

	return (
		<>
			<Conditional if={showPopup}>
				<AllReviewsModal
					key={
						showInitialReviewProps
							? 'filtered-modal'
							: 'default-modal'
					}
					open={modalOpen}
					onOpenChange={handleModalOpenChange}
					title={intl.t('REVIEWS.plural')}
					tgid={String(id)}
					lang={lang ?? DEFAULT_LANG}
					isMobile={false}
					initialReviews={userReviews}
					reviewsDetails={reviewsDetails}
					reviewsFetcher={modalReviewsFetcher}
					reviewsMediaFetcher={reviewsMediaFetcher}
					strings={labels}
					trackingContext={modalTrackingContext}
					getRatingFilterLabel={localizedGetRatingFilterLabel}
					getSortTypeLabel={localizedGetSortTypeLabel}
					exposeSorting={exposeSorting}
					exposeFiltering={exposeFiltering}
					showLoadMore={exposeLoadMore}
					reviewsPerPage={initialShowCount}
					initialSortType={
						initialFilters.initialReviewSortType ??
						EReviewSortType.MostRelevant
					}
					initialRatingFilter={
						initialFilters.initialReviewRatingFilter
					}
					initialShowOnlyReviewsWithMedia={
						initialFilters.initialMediaFilter
					}
					modalConfig={modalConfig}
				/>
			</Conditional>

			<Conditional if={!onlyShowPopup}>
				<EspeonContent
					collapsed={collapsed}
					{...commonReviewContentProps}
					onReviewFilterChange={handleReviewFilterChange}
					onReviewSortChange={handleReviewSortChange}
					onMediaFilterChange={handleMediaFilterChange}
					{...initialFilters}
					shouldAutoFetchOnOpen={false}
				/>
			</Conditional>
		</>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		params: { id, lang },
	} = ownProps;
	const travelerMediaData = getTravelerMedia(
		state,
		id,
	) as TTravelerMediaProps;

	return {
		travelerMediaData,
		lang,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchTravelerMedia(id: string | number, offset = 0, limit = 5) {
		dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
	},
});

const ConnectedReviewSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return <ReviewSection {...ownProps} {...stateProps} {...dispatchProps} />;
};

export default ConnectedReviewSection;
