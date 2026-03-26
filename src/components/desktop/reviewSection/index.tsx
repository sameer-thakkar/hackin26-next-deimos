import { useCallback, useEffect, useState } from 'react';
import { connect } from 'react-redux';

import { Button, Icon, Modal, Text } from '@headout/eevee';
import type { EReviewRatingFilter } from '@headout/espeon/types';
import { EReviewSortType } from '@headout/espeon/types';
import Cross from '@headout/onix/web/ui/cross/Cross';

import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/ratingBar';
import type { TProps as TTravelerMediaProps } from 'Components/common/travelerMediaTiles/interface';
import type { TReviewContentProps } from 'Components/desktop/reviewSection/components/EspeonContent/types';

import { getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';

import { strings } from 'Constants/strings';

import EspeonContent from './components/EspeonContent';
import { reviewModalStyles } from './styles';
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
	const { id } = product;
	const [pageReviewFilter, setPageReviewFilter] =
		useState<EReviewRatingFilter | null>(null);
	const [pageReviewSort, setPageReviewSort] =
		useState<EReviewSortType | null>(EReviewSortType.MostRelevant);
	const [pageMediaFilter, setPageMediaFilter] = useState<boolean>(false);
	const [currentFilteredReviews, setCurrentFilteredReviews] =
		useState(userReviews);

	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit } = reviewsDetails;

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

	// Wrap onShowAllClick to track when modal is opened via "show more reviews" CTA
	const handleShowAllClick = useCallback(() => {
		setShouldAutoFetch(true);
		onShowAllClick?.();
	}, [onShowAllClick]);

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

	const handleReviewFilterChange = (filter: EReviewRatingFilter | null) => {
		setPageReviewFilter(filter);
	};

	const handleReviewSortChange = (sort: EReviewSortType | null) => {
		setPageReviewSort(sort);
	};

	const handleMediaFilterChange = (hasMedia: boolean) => {
		setPageMediaFilter(hasMedia);
	};

	const handleReviewsUpdate = (reviews: any[]) => {
		setCurrentFilteredReviews(reviews);
	};

	let initialFilters: {
		initialReviewRatingFilter?: EReviewRatingFilter | null;
		initialMediaFilter?: boolean;
		initialReviewSortType?: EReviewSortType | null;
	} = {};
	if (showInitialReviewProps) {
		// When showInitialReviewProps is true, use current page filters (from show all button)
		initialFilters = {
			initialReviewRatingFilter: pageReviewFilter,
			initialMediaFilter: pageMediaFilter,
			initialReviewSortType: pageReviewSort,
		};
	} else {
		// When showInitialReviewProps is false, use default values (from independent modal button)
		initialFilters = {
			initialReviewRatingFilter: null,
			initialMediaFilter: false,
			initialReviewSortType: EReviewSortType.MostRelevant,
		};
	}

	const handleModalOpenChange = (open: boolean) => {
		setModalOpen(open);
		if (!open) {
			setShouldAutoFetch(false);
			if (handleModalClose) {
				handleModalClose();
			}
		}
	};

	const styles = reviewModalStyles();

	return (
		<>
			<Conditional if={showPopup}>
				<Modal.Root
					open={modalOpen}
					onOpenChange={handleModalOpenChange}
				>
					<Modal.Portal>
						<Modal.Overlay />
						<Modal.Content
							width='762px'
							height='90%'
							className={styles.modalContent}
						>
							{/* Fixed Header */}
							<div className={styles.header}>
								<Modal.Title asChild>
									<Text textStyle={'heading.medium'}>
										{strings.REVIEWS.plural}
									</Text>
								</Modal.Title>
								<Modal.Close asChild>
									<Button
										as='button'
										variant='primary'
										btnType='transparent'
										size='small'
										icon={
											<Icon
												svg={Cross}
												height={16}
												width={16}
											/>
										}
										aria-label='Close'
										data-qa-marker='qaid-review-section-modal-close-button'
										data-testid='modal-close-icon'
									/>
								</Modal.Close>
							</div>

							{/* Scrollable Content */}
							<div className={styles.content}>
								<EspeonContent
									collapsed={false}
									{...commonReviewContentProps}
									{...initialFilters}
									userReviews={
										showInitialReviewProps
											? currentFilteredReviews
											: userReviews
									}
									key={
										showInitialReviewProps
											? 'filtered-modal'
											: 'default-modal'
									}
									shouldAutoFetchOnOpen={shouldAutoFetch}
								/>
							</div>
						</Modal.Content>
					</Modal.Portal>
				</Modal.Root>
			</Conditional>

			<Conditional if={!onlyShowPopup}>
				<EspeonContent
					collapsed={collapsed}
					{...commonReviewContentProps}
					onReviewFilterChange={handleReviewFilterChange}
					onReviewSortChange={handleReviewSortChange}
					onMediaFilterChange={handleMediaFilterChange}
					onReviewsUpdate={handleReviewsUpdate}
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

export default connect(mapStateToProps, mapDispatchToProps)(ReviewSection);
