import { css } from '@headout/pixie/css';

export const flexibleCancellationContainer = css({
	display: 'flex',
	gap: 'space.12',
});

export const toggleContainerStyles = css({
	padding: 'space.16 !important',
	borderBottom: '6px solid #f8f8f8',

	display: 'flex',
	gap: 'space.16',
	justifyContent: 'space-between',

	'& span': {
		marginTop: '0.125rem',
		alignSelf: 'start',
	},

	'& img': {
		alignSelf: 'start',
	},

	'@media (min-width: 768px)': {
		marginTop: '3.5rem',
		marginBottom: '-space.16',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		borderRadius: 'radius.6',
		gap: 'space.24',

		'& .checkbox': {
			marginTop: '0.125rem!',
		},
	},
});

export const infoButtonStyles = css({
	color: 'semantic.link.candy',
	display: 'inline',
});

export const infoPopupStyles = css({
	'& .core-modal-container': {
		background: 'rgba(0, 0, 0, 0.4)',
	},
	'& .core-modal-content': {
		minWidth: 'auto!',
		minHeight: 'auto!',
		borderRadius: 'radius.12',

		'& .modal-close-button': {
			margin: '0px',
		},
	},
});

export const flexContentStyles = {
	textContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
	}),
	heading: css({
		fontSize: 'font.size.18',
		lineHeight: 'lh.24',
		letterSpacing: 'ls.0',
		fontWeight: 'font.weight.600',
		fontFamily: 'font.family.ht',

		'@media (max-width: 768px)': {
			fontSize: 'font.size.16 !important',
			lineHeight: 'lh.20',
			fontWeight: 'font.weight.500',
		},
	}),
	subheading: css({
		fontSize: 'font.size.14',
		lineHeight: 'lh.20',
		letterSpacing: 'ls.0',
		fontWeight: 'font.weight.300',
		fontFamily: 'font.family.ht',
	}),
};

export const flexiCancellationInfoModalContentStyles = css({
	minWidth: '49.5rem!',
	borderRadius: 'radius.12',
});
