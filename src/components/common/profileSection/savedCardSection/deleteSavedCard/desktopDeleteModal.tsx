import { Button, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Image from 'Components/common/image';

import { strings } from 'Constants/strings';

const layoutStyles = {
	container: css({
		width: '32.375rem',
		borderRadius: 'radius.12',
		padding: 'space.24',
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.24',
	}),
	contentWrapper: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
	}),
	textWrapper: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
	}),
	buttonContainer: css({
		display: 'flex',
		gap: 'space.12',
		justifyContent: 'flex-end',
	}),
};

// Typography styles
const textStyles = {
	heading: css({
		textStyle: 'Semantics/Heading/Medium',
	}),
	paragraph: css({
		textStyle: 'Semantics/Para/Large',
	}),
};

// Button styles
const buttonStyles = {
	cancel: css({
		width: 'max-content',
		padding: '0.875rem 1rem',
		color: 'black',
		borderColor: '#E2E2E2 !important',
	}),
	remove: css({
		width: 'max-content',
		padding: '0.875rem 1rem',
		backgroundColor: 'black !important',
		borderColor: '#111111 !important',
	}),
};

export const DESKTOP_DELETE_SAVED_CARD_MODAL_ID =
	'desktop-delete-saved-card-modal';

export const DesktopDeleteModal = ({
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
			id={DESKTOP_DELETE_SAVED_CARD_MODAL_ID}
			data-qa-marker='desktop-delete-card-modal'
		>
			<div className={layoutStyles.contentWrapper}>
				<Image
					src={'/static/svg/desktop/trash-icon.svg'}
					alt='trash-icon'
					width={59}
					height={71}
				/>
				<div className={layoutStyles.textWrapper}>
					<Text className={textStyles.heading}>
						{strings.SAVED_CARDS.DELETE_SAVED_CARD.MODAL_TITLE}
					</Text>
					<Text className={textStyles.paragraph}>
						{strings.formatString(
							strings.SAVED_CARDS.DELETE_SAVED_CARD
								.MODAL_SUBTITLE,
							lastFourDigits ?? '',
						)}
					</Text>
				</div>
			</div>
			<div className={layoutStyles.buttonContainer}>
				<Button
					as='button'
					size='large'
					primaryText={strings.SAVED_CARDS.DELETE_SAVED_CARD.CANCEL}
					variant='secondary'
					className={buttonStyles.cancel}
					state={isDeleting ? 'disabled' : 'default'}
					onClick={closeModal}
					data-qa-marker='delete-card-cancel-button'
				/>

				<Button
					as='button'
					size='large'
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
