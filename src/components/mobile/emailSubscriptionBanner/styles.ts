import { css, sva } from '@headout/pixie/css';

export const sectionStyles = sva({
	slots: ['container', 'title', 'description', 'inputContainer'],
	base: {
		container: {
			paddingBlockStart: 'space.24',
			paddingInline: 'space.16',
			paddingBlockEnd: 'space.32',
			backgroundColor: 'semantic.surface.dark.primary.1',
			height: '[218px]',
			position: 'relative',
		},
		title: {
			// oldFontToken: Heading/Small;
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.18',
			fontWeight: 'font.weight.500',
			lineHeight: 'lh.24',
			letterSpacing: 'ls.6',
			color: 'semantic.text.white',
			marginBottom: 'space.6',
			width: '[224px]',
		},
		description: {
			width: '[224px]',
			textStyle: 'Semantics/Para/Small',
			color: 'semantic.text.white',
			marginBottom: 'space.12',
			//styleName: Paragraph/Small;
			fontFamily: 'font.family.ht',
			fontSize: '12px',
			fontWeight: '300',
			lineHeight: '20px',
		},
		inputContainer: {
			width: '[100%]',
			height: '[3.5rem]',
		},
	},
});

export const emailIllustration = css({
	position: 'absolute',
	top: '-42px',
	right: '0px',
	zIndex: 0,

	'& svg': {
		position: 'relative',

		'&::after': {
			content: '""',
			position: 'absolute',
			bottom: 0,
			left: 0,
			height: '50%',
			width: '100%',
			boxShadow: 'inset 0 -5px -10px #150029',
		},
	},
});
export const arrowIllustration = css({
	position: 'absolute',
	top: '88px',
	right: '78px',
	zIndex: 0,

	'& svg': {
		position: 'relative',

		'&::after': {
			content: '""',
			position: 'absolute',
			bottom: 0,
			left: 0,
			height: '50%',
			width: '100%',
			boxShadow: 'inset 0 -5px -10px #150029',
		},
	},
});
