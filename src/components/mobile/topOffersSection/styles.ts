import { css, sva } from '@headout/pixie/css';

export const sectionStyles = sva({
	slots: [
		'productCardsContainer',
		'marqueeContainer',
		'marqueeLabel',
		'marqueeLabelContainer',
	],
	base: {
		productCardsContainer: {
			display: 'flex',
			gap: 'space.16',
			overflowX: 'auto',
			padding: '0 token(spacing.space.16)',
			overflowY: 'hidden',
			scrollbarWidth: 'none',
			'&::-webkit-scrollbar': {
				display: 'none',
			},
			'&::-webkit-scrollbar-track': {
				display: 'none',
			},
			'&::-webkit-scrollbar-thumb': {
				display: 'none',
			},
		},
		marqueeContainer: {
			marginTop: 'space.24',
			width: '100%',
			height: '[28px]',
			background:
				'linear-gradient(90.17deg, #024F00 3.42%, #54AB46 33.9%, #309352 69.47%, #39903C 92.1%)',
		},
		marqueeLabel: {
			padding: 'space.8',
			whiteSpace: 'nowrap',
		},
		marqueeLabelContainer: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.8',
			height: '[28px]',
			marginInlineEnd: 'space.8',
		},
	},
});

export const pageSectionRootOverrideStyles = css.raw({
	background:
		'linear-gradient(172.63deg, #FFFFFF 50.11%, rgba(219, 255, 218, 0.4) 93.48%)',
});

export const pageSectionContentOverrideStyles = css.raw({
	margin: '0px 0px',
	'@media (max-width: 768px)': {
		margin: '0px 0px',
	},
});
