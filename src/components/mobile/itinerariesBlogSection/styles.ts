import { sva } from '@headout/pixie/css';

export const itinerariesBlogSectionStyles = sva({
	slots: ['container', 'sectionTitle'],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			rowGap: 'space.16',
			marginBlockEnd: 'space.48',
		},
		sectionTitle: {
			color: 'semantic.text.grey.2',
			// oldFontToken: Heading/Small;
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.18',
			fontWeight: 'font.weight.500',
			lineHeight: 'lh.24',
			letterSpacing: 'ls.6',
			paddingLeft: 'space.16',
		},
	},
});
