import { css, sva } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

export const container = css({
	display: 'flex',
	flexDirection: 'column',
	rowGap: 'space.16',
	padding: '1.5rem 0',
	backgroundColor: 'semantic.surface.dark.primary.1',
	position: 'relative',
});

export const heading = css({
	// oldFontToken: Heading/Small;
	fontFamily: 'font.family.hd',
	fontSize: 'font.size.18',
	fontWeight: 'font.weight.500',
	lineHeight: 'lh.24',
	letterSpacing: 'ls.6',
	color: 'core.primary.white',
	padding: '0 1rem',
	zIndex: 2,
});

export const horizontalScroll = css({
	display: 'flex',
	flexDirection: 'row',
	gap: 'space.16',
	padding: '0 1rem',
	overflowX: 'auto',
	boxShadow: `0 -5px 10px ${token('colors.semantic.surface.dark.primary.1')}`,
	zIndex: 1,
	'&::-webkit-scrollbar': {
		display: 'none',
	},
});

export const blogItem = sva({
	slots: ['container', 'textContainer', 'image', 'title', 'subtext'],
	base: {
		container: {
			pos: 'relative',
			border: '1px solid #FFFFFF33',
			display: 'flex',
			flexDirection: 'column',
			minWidth: '247px',
			maxWidth: '247px',
			justifyContent: 'end',
			borderRadius: 'radius.8',
			overflow: 'hidden',
			transition: 'transform 0.3s',

			'&:active': {
				transform: 'scale(0.96)',
			},
		},
		textContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.4',
			padding: 'space.8',
			backgroundColor: '#2E1B40',
		},
		title: {
			textStyle: 'Semantics/Subheading/Regular',
			color: 'core.primary.white',
		},
		subtext: {
			textStyle: 'Semantics/Para/Small',
			color: 'core.primary.white',
			overflow: 'hidden',
			textOverflow: 'ellipsis',
			lineClamp: 2,
			opacity: 0.8,
		},
		image: {
			position: 'relative',
			width: '100%',
			height: '100%',

			'&::after': {
				content: '""',
				position: 'absolute',
				left: 0,
				bottom: 0,
				height: '50%',
				width: '100%',
				background:
					'linear-gradient(180deg, rgba(46, 27, 64, 0) 0%, #2E1B40 100%)',
				zIndex: 1,
			},
		},
	},
	variants: {
		item: {
			single: {
				container: {
					flexDirection: 'row',
					minWidth: '100%',
				},
				subtext: {
					lineClamp: 3,
				},
				image: {
					minWidth: '169px',

					'&::after': {
						left: 'none',
						right: 0,
						height: '100%',
						width: '50%',
						background:
							'linear-gradient(90deg, rgba(46, 27, 64, 0) 0%, #2E1B40 100%)',
					},
				},
			},
		},
	},
});

export const mapIllustration = css({
	position: 'absolute',
	top: '-37px',
	right: '13px',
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
