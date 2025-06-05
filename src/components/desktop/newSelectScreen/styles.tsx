import { css } from '@headout/pixie/css';

export const navigationButtonsContainer = css({
	display: 'flex',
	justifyContent: 'space-between',
	paddingRight: '12px',
	alignItems: 'center',
	marginTop: 'space.8',
});

export const styles = {
	navigationContainer: css({
		display: 'flex',
		alignItems: 'center',
	}),

	container: css({
		borderBottom: '1px solid #E2E2E2',
		paddingBottom: '24px',

		marginTop: '25px',
		position: 'relative',

		'& .banner-image': {
			position: 'absolute',
			top: '0',
			right: '0',
		},

		'& .modal-content': {
			borderRadius: '12px',
			display: 'block !important',
			width: '80vw',
		},
		'& .custom-swiper-slide': {
			paddingY: '16px',
			paddingX: '1px',
		},

		'& .heading-overrides': {
			fontSize: '16px !important',
		},
	}),

	ratingHeading: css({
		display: 'flex',
		alignItems: 'center',
		gap: '4px',
		color: 'semantic.text.candy',
		'& .heading': {
			textStyle: 'heading.large',
		},
	}),

	subtext: css({
		textStyle: 'ui.label.medium',
		marginTop: '4px',
		marginBottom: '16px',

		'& span': {
			textStyle: 'ui.label.medium.heavy',
		},
	}),

	subheading: css({
		textStyle: 'subheading.large',
		fontSize: '16px !important',
	}),

	reviewCardContainer: css({
		display: 'flex',
		alignItems: 'center',
		width: '100%',
		overflowX: 'auto',
		gap: '12px',
		marginTop: '12px',
		paddingRight: '16px',
		scrollbarWidth: 'none',
		// @ts-expect-error
		msOverflowStyle: 'none',
		'&::-webkit-scrollbar': {
			display: 'none',
		},
		'-webkit-overflow-scrolling': 'touch',
	}),

	buttonContainer: css({
		paddingRight: '16px',
		marginTop: '16px',
	}),
};
