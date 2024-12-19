import { css } from '@headout/pixie/css';

export const toggleContainerStyles = css({
	paddingX: 'space.16',
	paddingY: 'space.20',
	borderBottom: '6px solid #f8f8f8',

	display: 'flex',
	gap: 'space.12',

	'& .checkbox': {
		marginRight: '0px!',
		width: '1.25rem!',
		height: '1.25rem!',
		alignSelf: 'start',

		'&:not(.checked)': {
			borderColor: 'core.grey.400!',
		},
	},

	'& img': {
		alignSelf: 'start',
	},

	'& .description': {
		display: 'inline',
		marginTop: 'space.2',
	},

	'@media (min-width: 768px)': {
		paddingY: '1.125rem',
		marginTop: '3.5rem',
		marginBottom: '-space.16',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		borderRadius: 'radius.6',

		'& .checkbox': {
			marginTop: '0.125rem!',
		},

		'& .description': {
			marginTop: 'space.8',
			marginRight: 'space.4',
		},
	},
});

export const infoButtonStyles = css({
	fontFamily: 'font.family.ht',
	fontWeight: 'font.weight.300',
	color: 'semantic.link.candy',

	fontSize: 'font.size.14',
	lineHeight: 'lh.20',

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
