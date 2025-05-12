import { sva } from '@headout/pixie/css';

export const storyInfoBarStyles = sva({
	slots: [
		'infoBarContainer',
		'infoBarContent',
		'creatorInfoContainer',
		'creatorProfilePicture',
		'nameIdContainer',
		'creatorName',
		'creatorId',
	],
	base: {
		infoBarContainer: {
			width: '100%',
			background:
				'linear-gradient(180deg, rgba(17, 17, 17, 0) 0%, rgba(17, 17, 17, 0.75) 100%)',
			padding: '0 1rem',
			zIndex: '10000',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'start',
			flexDirection: 'column',
		},
		infoBarContent: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'start',
			width: '100%',
			height: '[36px]',
		},
		creatorInfoContainer: {
			display: 'flex',
			alignItems: 'start',
			justifyContent: 'start',
			width: '100%',
			height: '[36px]',
		},
		creatorProfilePicture: {
			width: '[36px]',
			height: '[36px]',
			borderRadius: '36px',
			marginRight: '6px',
			overflow: 'hidden',
		},
		nameIdContainer: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'start',
			justifyContent: 'start',

			'& p': {
				color: 'semantic.text.white !important',
			},
		},
		creatorName: {
			textStyle: 'Semantics/UI Label/Medium (Heavy)',
		},
		creatorId: {
			textStyle: 'Semantics/UI Label/Small',
		},
	},
});
