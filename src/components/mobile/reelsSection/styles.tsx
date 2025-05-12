import { sva } from '@headout/pixie/css';

export const reelsContainerStyles = sva({
	slots: ['sectionContainer', 'sectionTitle', 'reelContainer'],
	base: {
		sectionContainer: {
			paddingBottom: '48px',
		},
		sectionTitle: {
			position: 'relative',
			color: 'semantic.text.grey.2',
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
			display: 'flex',
			flexDirection: 'column',
		},
	},
});
