import { css } from '@headout/pixie/css';

export const savedCardStyles = {
	container: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
	}),

	cardContainer: css({
		display: 'flex',
		flexDirection: 'column',
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.12',
	}),

	titleText: css({
		textStyle: 'ui.label.medium',
		'@media (max-width: 768px)': {
			textStyle: 'ui.label.regular',
		},
	}),

	contentWrapper: css({
		display: 'flex',
		flexDirection: 'column',
		padding: '1.25rem 1rem',
		gap: 'space.16',
		'@media (max-width: 768px)': {
			padding: 'space.16',
			gap: 'space.12',
		},
	}),

	cardDetailsWrapper: css({
		display: 'flex',
		gap: 'space.12',
		'@media (max-width: 768px)': {
			justifyContent: 'space-between',
			gap: 'initial',
		},
	}),

	leftSection: css({
		display: 'flex',
		gap: 'space.12',
	}),

	cardDetailsContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.4',
		'@media (max-width: 768px)': {
			gap: 'initial',
		},
	}),

	cardNameContainer: css({
		display: 'flex',
		gap: 'space.8',
		'@media (max-width: 768px)': {
			gap: 'initial',
		},
	}),
};

export const cardTextStyles = {
	cardNameSmall: css({
		textStyle: 'heading.small',
	}),

	cardNameRegular: css({
		textStyle: 'heading.regular',
		'@media (max-width: 768px)': {
			textStyle: 'heading.small',
		},
	}),

	cardDetails: css({
		textStyle: 'ui.label.small',
	}),

	iconContainer: css({
		borderWidth: '0.5px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.4',
		padding: '6px 6px 6px 4px',
		height: 'fit-content',
	}),
};

export const radioButtonWrapperStyles = css({
	height: '1.5rem',
	width: '1.5rem',
	marginTop: '0.125rem',
	'@media (max-width: 768px)': {
		height: '1.25rem',
		width: '1.25rem',
	},
});
