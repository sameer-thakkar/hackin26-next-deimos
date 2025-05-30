import Image from 'next/image';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { strings } from 'Constants/strings';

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
			minHeight: '300px',
			margin: 'auto',
			width: '16.875rem',
			position: 'absolute',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			border: 'none',
			padding: 0,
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
		},
	}),

	title: css({
		textStyle: 'Semantics/Heading/Small',

		'@media (max-width: 768px)': {
			textStyle: 'Semantics/Heading/Medium',
			textAlign: 'center',
		},
	}),
	description: css({
		textStyle: 'Semantics/UI Label/Small',

		'@media (max-width: 768px)': {
			textStyle: 'Semantics/UI Label/Medium',
			textAlign: 'center',
		},
	}),
};

export const NoSavedCard = ({ isMobile }: NoSavedCardProps) => {
	return (
		<div className={styles.container} data-qa-marker='no-saved-cards'>
			<Image
				src={'/static/svg/desktop/cardImg.svg'}
				alt='card'
				width={isMobile ? 185.26 : 70}
				height={isMobile ? 165 : 63}
			/>
			<div className={textStyles.contentWrapper}>
				<Text className={textStyles.title}>
					{strings.SAVED_CARDS.NO_SAVED_CARD.TITLE}
				</Text>
				<Text className={textStyles.description}>
					{strings.SAVED_CARDS.NO_SAVED_CARD.SUBTITLE}
				</Text>
			</div>
		</div>
	);
};
