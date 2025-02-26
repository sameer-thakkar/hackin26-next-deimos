import { sva } from '@headout/pixie/css';

export const sectionStyles = sva({
	slots: [
		'container',
		'title',
		'marqueeContainer',
		'marqueeLabel',
		'marqueeLabelContainer',
	],
	base: {
		container: {
			marginBlockEnd: 'space.48',
			background:
				'linear-gradient(172.63deg, #FFFFFF 50.11%, rgba(219, 255, 218, 0.4) 93.48%)',
		},
		title: {
			color: 'semantic.text.grey.2',
			// oldFontToken: Heading/Small;
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.18',
			fontWeight: 'font.weight.500',
			lineHeight: 'lh.24',
			letterSpacing: 'ls.6',
			padding: '0 0 0 1rem !important',
			marginBottom: 'space.16',
		},
		marqueeContainer: {
			marginTop: 'space.24',
			width: '100%',
			height: '28px',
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
			height: '28px',
			marginInlineEnd: 'space.8',
		},
	},
});
