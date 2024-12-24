import { sva } from '@headout/pixie/css';

export const reelTileStyles = sva({
	slots: ['tileContainer', 'videoOverlay', 'creatorLabel'],
	base: {
		tileContainer: {
			minWidth: '7rem',
			width: '7rem',
			maxWidth: '7rem',
			height: '10.75rem',
			maxHeight: '10.75rem',
			padding: '.375rem',
			background: 'linear-gradient(180deg, #FFE5E5 0%, #FFE5E5 100%)',
			position: 'relative',
			borderRadius: '28px',
			overflow: 'hidden',
			_active: {
				transform: 'scale(0.98)',
			},
			_focus: {
				transform: 'scale(0.98)',
			},
			'& .inner-border': {
				padding: '4px',
				background:
					'linear-gradient(180deg, #DEBBBB 0%, #FFD8D8 59.23%)',
				display: 'block',
				overflow: 'hidden',
				borderRadius: '24px',
				position: 'relative',
				maxHeight: '100%',
				height: '10rem',
			},
			'& img': {
				overflow: 'hidden',
				borderRadius: '20px',
				maxHeight: '100%',
				height: '9.5rem !important',
			},
		},
		videoOverlay: {
			position: 'absolute',
			top: '.25rem',
			left: '.25rem',
			right: '.25rem',
			bottom: '.25rem',
			borderRadius: '20px',
			padding: 'space.10',
			display: 'flex',
			justifyContent: 'flex-start',
			alignItems: 'flex-end',
			background:
				'linear-gradient(180deg, rgba(0, 0, 0, 0) 61.25%, #000000 100%)',
		},
		creatorLabel: {
			color: 'white',
			textStyle: 'Semantics/UI Label/Extra Small',
			maxWidth: '4.5rem',
			overflow: 'hidden',
			whiteSpace: 'nowrap',
			textOverflow: 'ellipsis',
			margin: '0',
		},
	},
});

export const sectionStyles = sva({
	slots: ['sectionContainer', 'sectionTitle', 'reelContainer'],
	base: {
		sectionContainer: {
			paddingBottom: '48px',
			background:
				'linear-gradient(180deg, #FEFEFE 0%, #FFF2F8 35.74%, #FEFEFE 92.75%)',
		},
		sectionTitle: {
			position: 'relative',
			color: 'semantic.text.grey.2',
			// oldFontToken: Heading/Small;
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.18',
			fontWeight: 'font.weight.500',
			lineHeight: 'lh.24',
			letterSpacing: 'ls.6',
			paddingLeft: 'space.16',
		},
		reelContainer: {
			width: '100%',
			height: '100%',
		},
	},
});

export const reelInfoBarStyles = sva({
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
			position: 'fixed',
			bottom: '0',
			left: '0',
			right: '0',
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
			height: '36px',
		},
		creatorInfoContainer: {
			display: 'flex',
			alignItems: 'start',
			justifyContent: 'start',
			width: '100%',
			height: '36px',
		},
		creatorProfilePicture: {
			width: '36px',
			height: '36px',
			borderRadius: '36px',
			marginRight: '6px',
			overflow: 'hidden',
		},
		nameIdContainer: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'start',
			justifyContent: 'start',
		},
		creatorName: {
			textStyle: 'Semantics/UI Label/Medium (Heavy)',
			color: 'semantic.text.white',
			margin: 0,
			textShadow:
				'0px 4px 22px 0px rgba(0, 0, 0, 0.2), 0px 1px 4px 0px rgba(0, 0, 0, 0.1)',
		},
		creatorId: {
			textStyle: 'Semantics/UI Label/Small',
			color: 'semantic.text.white',
			margin: 0,
			textShadow:
				'0px 4px 22px 0px rgba(0, 0, 0, 0.2), 0px 1px 4px 0px rgba(0, 0, 0, 0.1)',
		},
	},
});

export const reelHeaderStyles = sva({
	slots: ['headerContainer', 'backButton'],
	base: {
		headerContainer: {
			width: '100%',
			height: '52px',
			background:
				'linear-gradient(0deg, rgba(17, 17, 17, 0) 0%, rgba(17, 17, 17, 0.75) 100%)',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'start',
			padding: '0 1rem',
			zIndex: '10000',
			position: 'fixed',
			top: '0',
			left: '0',
			right: '0',
		},
		backButton: {
			background: 'none',
			border: 'none',
			cursor: 'pointer',
			padding: '0',
			height: '100%',
			width: '20px',
		},
	},
});
