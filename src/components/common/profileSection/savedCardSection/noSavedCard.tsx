import Image from 'next/image';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { EmptyStateIllustration } from 'Components/mobile/emptyStateIllustration';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { EMPTY_STATE_IMAGS } from 'Constants/constants';

interface NoSavedCardProps {
	isMobile?: boolean;
}

const styles = {
	container: css({
		display: 'flex',
		gap: 'space.12',
		alignItems: 'center',
		borderWidth: '1px',
		borderColor: 'semantic.dividers.primary',
		borderRadius: 'radius.8',
		padding: 'space.16',

		'@media (max-width: 768px)': {
			flexDirection: 'column',
			gap: '0',
			justifyContent: 'center',
			textAlign: 'center',
			width: '100vw',
			position: 'absolute',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			border: 'none',
			padding: 0,
			borderRadius: 0,
		},
	}),
};

const textStyles = {
	contentWrapper: css({
		display: 'flex',
		gap: 'space.4',
		flexDirection: 'column',

		'@media (max-width: 768px)': {
			alignItems: 'center',
			gap: 'space.8',
			paddingX: 'space.16',
			paddingTop: 'space.6',
		},
	}),

	title: css({
		textStyle: 'heading.small',

		'@media (max-width: 768px)': {
			textStyle: 'heading.medium',
			textAlign: 'center',
		},
	}),
	description: css({
		textStyle: 'ui.label.small',

		'@media (max-width: 768px)': {
			textStyle: 'ui.label.medium',
			textAlign: 'center',
		},
	}),
};

export const NoSavedCard = ({ isMobile }: NoSavedCardProps) => {
	const intl = useIntlAdapter();
	return (
		<div className={styles.container} data-qa-marker='no-saved-cards'>
			{isMobile ? (
				<EmptyStateIllustration
					imgUrl={EMPTY_STATE_IMAGS.NO_SAVED_CARD}
					backgroundImgUrl={EMPTY_STATE_IMAGS.NO_SAVED_CARD_BG}
				/>
			) : (
				<Image
					src={EMPTY_STATE_IMAGS.NO_SAVED_CARD_DESKTOP}
					alt='no saved cards'
					width={70}
					height={63}
				/>
			)}
			<div className={textStyles.contentWrapper}>
				<Text className={textStyles.title}>
					{intl.t('SAVED_CARDS.NO_SAVED_CARD.TITLE')}
				</Text>
				<Text className={textStyles.description}>
					{intl.t('SAVED_CARDS.NO_SAVED_CARD.SUBTITLE')}
				</Text>
			</div>
		</div>
	);
};
