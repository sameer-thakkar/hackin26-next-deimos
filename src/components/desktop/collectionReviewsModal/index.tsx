import { useSelector } from 'react-redux';

import { Button, Text } from '@headout/eevee';

import Modal from 'Components/common/modal';
import ReviewElement from 'Components/common/reviewElement';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { getRandomImage } from 'Utils/reviewUtils';
import { getCollectionReviews } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { collectionReviewsModalRecipe } from './styles';
import type { TCollectionReviewsModal } from './types';

const CollectionReviewsModal = ({
	collectionId,
	showModal,
	onClose,
}: TCollectionReviewsModal) => {
	const styles = collectionReviewsModalRecipe();
	const collectionReviews = useSelector(state => {
		let reviewData;

		if (collectionId) {
			reviewData = getCollectionReviews(state, collectionId);
		}

		return reviewData;
	});

	const reviewElements = collectionReviews?.reviews.map(review => {
		const key = `review-elem-${review.id}`;
		const reviewerImageUrl =
			review.reviewerImgUrl ??
			getRandomImage(review.nonCustomerName ?? '');
		return (
			<ReviewElement
				key={key}
				{...review}
				experimentVariant='Treatment'
				showCountryFlag={false}
				compactHeader={true}
				reviewerImageUrl={reviewerImageUrl}
				disableImageClick={true}
			/>
		);
	});

	return (
		<div className={styles.root}>
			<Modal open={showModal} onRequestClose={onClose}>
				<div className={styles.content}>
					<div className={styles.header}>
						<Text
							as='h2'
							textStyle='Semantics/Heading/Medium'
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
				</div>
			</Modal>
		</div>
	);
};

export default CollectionReviewsModal;
