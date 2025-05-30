import { Button, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Image from 'Components/common/image';

import { strings } from 'Constants/strings';

const layoutStyles = {
	container: css({
		padding: '1.75rem 1rem 1rem 1rem',
		display: 'flex',
		flexDirection: 'column',
		gap: '2rem',
	}),
	contentWrapper: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.16',
	}),
	iconTitleWrapper: css({
		display: 'flex',
		gap: 'space.4',
		flexDirection: 'column',
	}),
	buttonContainer: css({
		display: 'flex',
		gap: 'space.12',
	}),
};

// Typography styles
const textStyles = {
	heading: css({
		textStyle: 'Semantics/Heading/Medium',
	}),
	paragraph: css({
		textStyle: 'Semantics/Para/Regular',
	}),
};

// Button styles
const buttonStyles = {
	cancel: css({
		padding: '0.875rem 1rem',
		color: 'black',
		background: '#F8F8F8 !important',
		borderColor: '#F8F8F8 !important',
	}),
	remove: css({
		padding: '0.875rem 1rem',
		backgroundColor: 'black !important',
		borderColor: '#111111 !important',
	}),
};

const MobileDeleteCardModal = ({
	closeModal,
	onDeleteCard,
	isDeleting,
	lastFourDigits,
}: {
	closeModal: () => void;
	onDeleteCard: () => void;
	isDeleting: boolean;
	lastFourDigits?: number;
}) => {
	return (
		<div
			className={layoutStyles.container}
			data-qa-marker='mobile-delete-card-modal'
		>
			<div className={layoutStyles.contentWrapper}>
				<div className={layoutStyles.iconTitleWrapper}>
					<Image
						src={'/static/svg/desktop/trash-icon.svg'}
						alt='trash-icon'
						width={72}
						height={62}
					/>
					<Text className={textStyles.heading}>
						{strings.SAVED_CARDS.DELETE_SAVED_CARD.MODAL_TITLE}
					</Text>
				</div>
				<Text className={textStyles.paragraph}>
					{strings.formatString(
						strings.SAVED_CARDS.DELETE_SAVED_CARD.MODAL_SUBTITLE,
						lastFourDigits ?? '',
					)}
				</Text>
			</div>
			<div className={layoutStyles.buttonContainer}>
				<Button
					as='button'
					size='medium'
					primaryText={strings.SAVED_CARDS.DELETE_SAVED_CARD.CANCEL}
					variant='tertiary'
					className={buttonStyles.cancel}
					state={isDeleting ? 'disabled' : 'default'}
					onClick={closeModal}
					data-qa-marker='delete-card-cancel-button'
				/>

				<Button
					as='button'
					size='medium'
					primaryText={strings.SAVED_CARDS.DELETE_SAVED_CARD.REMOVE}
					className={buttonStyles.remove}
					onClick={onDeleteCard}
					state={isDeleting ? 'loading' : 'default'}
					data-qa-marker='delete-card-remove-button'
				/>
			</div>
		</div>
	);
};

export default MobileDeleteCardModal;
