import { useRef } from 'react';
import { useSelector } from 'react-redux';

import { Button, Swipesheet, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import ReviewElement from 'Components/common/reviewElement';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { getRandomImage } from 'Utils/reviewUtils';
import { getCollectionReviews } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { collectionReviewsSwipesheetRecipe } from './styles';
import type { TCollectionReviewsSwipesheet } from './types';

const CollectionReviewsSwipesheet = ({
	collectionId,
	onCtaClick,
	open,
	setOpen,
	containerRef,
}: TCollectionReviewsSwipesheet) => {
	const styles = collectionReviewsSwipesheetRecipe();
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const collectionReviews = useSelector(state => {
		let reviewData;

		if (collectionId) {
			reviewData = getCollectionReviews(state, collectionId);
		}

		return reviewData;
	});

	const reviewElements = collectionReviews?.reviews.map(review => (
		<ReviewElement
			key={review.id}
			{...review}
			showCountryFlag={false}
			reviewerImageUrl={
				review.reviewerImgUrl ??
				getRandomImage(review.nonCustomerName ?? '')
			}
			isPopupItem={true}
			disableImageClick={true}
		/>
	));

	return (
		<Swipesheet.Root
			drag
			closeOnTapOutside
			open={open}
			setOpen={setOpen}
			variant='85p'
			container={document.body}
			scrollingContainerRef={containerRef}
			zIndex={100002} // 100001 is the z-index of the page header.
		>
			<Swipesheet.Portal>
				<Swipesheet.Overlay />
				<Swipesheet.Content
					className={styles.swipesheetContentWrapper}
					contentWrapperRef={contentWrapperRef}
				>
					<div className={styles.header}>
						<Text
							as='h2'
							textStyle='Semantics/Heading/Small'
							color='semantic.text.grey.1'
						>
							{strings.REVIEWS_SECTION.SECTION_HEADING}
						</Text>

						<Button
							as='button'
							size='small'
							icon={<CloseIcon />}
							whiteSpace={'nowrap'}
							btnType='transparent'
							onClick={() => setOpen(false)}
							className={styles.closeButton}
						/>
					</div>

					<div className={styles.reviews} ref={containerRef}>
						{reviewElements}
					</div>
				</Swipesheet.Content>
				<Conditional if={open}>
					<div className={styles.footer}>
						<div className={styles.footerBlock}>
							<Button
								as='button'
								size='medium'
								btnType='primary'
								primaryText={strings.CPEX_VIEW_ALL}
								onClick={() => {
									setOpen(false);
									onCtaClick();
								}}
							/>
						</div>
					</div>
				</Conditional>
			</Swipesheet.Portal>
		</Swipesheet.Root>
	);
};

export default CollectionReviewsSwipesheet;
