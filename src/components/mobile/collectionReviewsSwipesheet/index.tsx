import { useSelector } from 'react-redux';

import { Button, Text } from '@headout/eevee';
import { DraggableBottomSheet } from '@headout/espeon/components/common/DraggableBottomSheet';

import ReviewElement from 'Components/common/reviewElement';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { getRandomImage } from 'Utils/reviewUtils';
import { getCollectionReviews } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { collectionReviewsSwipesheetRecipe } from './styles';
import type { TCollectionReviewsSwipesheet } from './types';

const CollectionReviewsSwipesheet = ({
	collectionId,
	onClose,
	onCtaClick,
}: TCollectionReviewsSwipesheet) => {
	const styles = collectionReviewsSwipesheetRecipe();
	const collectionReviews = useSelector(state => {
		let reviewData;

		if (collectionId) {
			reviewData = getCollectionReviews(state, collectionId);
		}

		return reviewData;
	});

	useBodyScrollLock(true);

	const reviewElements = collectionReviews?.reviews.map(review => (
		<ReviewElement
			key={review.id}
			{...review}
			experimentVariant='Treatment'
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
		<div className={styles.root}>
			<DraggableBottomSheet
				sheetHeight='90%'
				isOverHeader
				onCloseCompletion={onClose}
			>
				<div className={styles.header}>
					<Text
						as='h2'
						textStyle='Semantics/Heading/Small'
						color='semantic.text.grey.1'
					>
						{strings.REVIEW_SECTION.HEADING}
					</Text>

					<Button
						as='button'
						size='small'
						icon={<CloseIcon />}
						whiteSpace={'nowrap'}
						// @ts-ignore
						btnType='transparent'
						onClick={onClose}
						className={styles.closeButton}
					/>
				</div>

				<div className={styles.reviews}>{reviewElements}</div>

				<div className={styles.footer}>
					<div className={styles.footerBlock}>
						<Button
							as='button'
							size='medium'
							btnType='primary'
							primaryText={strings.CPEX_VIEW_ALL}
							onClick={() => {
								onClose();
								onCtaClick();
							}}
						/>
					</div>
				</div>
			</DraggableBottomSheet>
		</div>
	);
};

export default CollectionReviewsSwipesheet;
