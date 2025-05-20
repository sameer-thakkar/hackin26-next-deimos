import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';

import { Text } from '@headout/eevee';
import type { TModalRef } from '@headout/espeon/components/common/Modal';
import { Modal } from '@headout/espeon/components/common/Modal';
import type {
	EReviewRatingFilter,
	EReviewSortType,
} from '@headout/espeon/types';
import { EReviewSortType as EReviewSortTypeEnum } from '@headout/espeon/types';

import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/ratingBar';
import type { TProps as TTravelerMediaProps } from 'Components/common/travelerMediaTiles/interface';
import ReviewContent from 'Components/desktop/reviewSection/components/Content';
import type { TReviewContentProps } from 'Components/desktop/reviewSection/components/Content/types';

import { getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import type { TReviewMediasResponse } from 'ReduxTypes/review';

import { strings } from 'Constants/strings';

import type { TReviewSectionProps } from './types';

const ReviewSection = ({
	product,
	collapsed = false,
	compactHeader,
	showCount: initialShowCount,
	totalReviews: totalReviewsCount,
	onShowAllClick,
	travelerMediaData,
	fetchTravelerMedia,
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
	const modalRef = useRef<TModalRef>(null);
	const [filteredReviews, setFilteredReviews] = useState<
		TReviewMediasResponse['items']
	>(userReviews || []);
	const [pageReviewFilter, setPageReviewFilter] =
		useState<EReviewRatingFilter | null>(null);
	const [pageReviewSort, setPageReviewSort] =
		useState<EReviewSortType | null>(EReviewSortTypeEnum.MostRelevant);
	const [pageMediaFilter, setPageMediaFilter] = useState<boolean>(false);

	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit } = reviewsDetails;

	useEffect(() => {
		if (onlyShowPopup || isPopupOpen) {
			modalRef.current?.open();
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

	if (!product) {
		return null;
	}

	const totalReviews = totalReviewsCount || userReviews.length;

	const commonReviewContentProps: Omit<
		TReviewContentProps,
		'isPopUp' | 'collapsed'
	> = {
		id,
		userReviews,
		initialShowCount,
		product,
		reviewCountries,
		fetchTravelerMedia,
		lang: lang!,
		compactHeader,
		showPopup,
		totalReviews,
		modalRef,
		onShowAllClick,
		travelerMediaData,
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

	const initialFilters: {
		initialReviewRatingFilter?: EReviewRatingFilter | null;
		initialMediaFilter?: boolean;
		initialReviewSortType?: EReviewSortType | null;
	} = {};
	if (showInitialReviewProps) {
		initialFilters.initialReviewRatingFilter = pageReviewFilter;
		initialFilters.initialMediaFilter = pageMediaFilter;
		initialFilters.initialReviewSortType = pageReviewSort;
	}

	return (
		<>
			<Conditional if={showPopup}>
				<Modal
					ref={modalRef}
					headerScrollBehavior={false}
					showCloseIcon
					onClose={handleModalClose}
					header={
						<Text textStyle={'Semantics/Heading/Medium'}>
							{strings.REVIEWS.plural}
						</Text>
					}
				>
					<ReviewContent
						collapsed={false}
						isPopUp={true}
						{...commonReviewContentProps}
						{...initialFilters}
						userReviews={filteredReviews}
					/>
				</Modal>
			</Conditional>

			<Conditional if={!onlyShowPopup}>
				<ReviewContent
					collapsed={collapsed}
					isPopUp={false}
					{...commonReviewContentProps}
					onReviewFilterChange={handleReviewFilterChange}
					onReviewSortChange={handleReviewSortChange}
					onMediaFilterChange={handleMediaFilterChange}
					onReviewsDataChange={setFilteredReviews}
					{...initialFilters}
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
