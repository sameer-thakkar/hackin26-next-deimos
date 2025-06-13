import { css } from '@headout/pixie/css';

export const bannerContainer = css({
	maxWidth: '[75rem]',
	margin: '0 token(spacing.space.16)',
	borderRadius: 'radius.16',
	position: 'relative',
	minHeight: '[24.125rem]',
	marginBottom: 'space.32 !important',
	border: '1px solid rgba(252, 230, 234, 1)',
	background:
		'radial-gradient(97.12% 293.35% at 0% 7.31%, #FFF7D9 0%, #FFFFFF 100%)',
	'@media (min-width: 768px)': {
		width: '100%',
		margin: '0 auto',
		minHeight: '[13.125rem]',
		overflow: 'hidden',
	},
});

export const mobileSection = css({
	display: 'flex',
	justifyContent: 'center',
	flexDirection: 'column',
	alignItems: 'flex-start',
	gap: 'space.12',
	zIndex: 2,
	width: '100%',
});

export const bannerContent = css({
	display: 'flex',
	flexDirection: 'column-reverse',
	justifyContent: 'space-between',
	alignItems: 'center',
	gap: 'space.8',
	padding: 'space.16',

	'@media (min-width: 768px)': {
		flexDirection: 'row',
		padding: '0px',
	},
});

export const leftSection = css({
	flex: '1',
	display: 'flex',
	flexDirection: 'column',
	maxWidth: '[42.5rem]',
	marginTop: 'space.48',
	zIndex: 2,

	'@media (min-width: 768px)': {
		marginTop: '0',
		padding:
			'token(spacing.space.24) 0 token(spacing.space.24) token(spacing.space.24)',
	},
});

export const rightSection = css({
	display: 'flex',
	justifyContent: 'flex-end',
	alignItems: 'center',
	height: '[12.5rem]',
	width: '[20.375rem]',
	zIndex: 2,

	'@media (min-width: 768px)': {
		height: '22.875rem',
		width: '26.25rem',
	},
});

export const title = css({
	margin: 'token(spacing.space.8) 0 token(spacing.space.4) 0 !important',
	textAlign: 'center !important',
	'@media (min-width: 768px)': {
		textAlign: 'left !important',
	},
});

export const subtitle = css({
	marginBottom: 'space.12',
	textAlign: 'center !important',
	'@media (min-width: 768px)': {
		width: 'fit-content',
		textAlign: 'left !important',
	},
});

export const ctaButton = css({
	boxShadow: '-0.0625rem -0.4375rem 1.25rem 0px rgba(158, 19, 86, 0.30)',
	marginTop: '[206px]',
	zIndex: 2,
});

export const leftSectionAppNudge = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
});

export const titleAppNudge = css({
	fontWeight: 'bold',
});

export const animatedNudgeContainer = css({
	overflow: 'hidden',
	transition:
		'max-height 0.3s ease-in-out, opacity 0.3s ease-in-out, transform 0.3s ease-in-out',
});

export const nudgeVisible = css({
	maxHeight: '[31.25rem]',
	opacity: 1,
	transform: 'translateY(0)',
});

export const mobileRiveContainer = css({
	width: '[100%]',
	height: '[20.375rem]',
	position: 'absolute',
	bottom: 0,
	borderBottomRightRadius: 'inherit',
	borderBottomLeftRadius: 'inherit',
});

export const DWEB_LEFT_BOTTOM_SECTION_BG = css({
	position: 'absolute !important',
	bottom: 0,
	filter: 'blur(50px)',
	backgroundColor: 'rgba(255, 229, 240, 1)',
	left: 0,
	width: '[578px]',
	height: '[105px]',
});

export const DWEB_RIGHT_SECTION_BG = css({
	position: 'absolute !important',
	top: 0,
	left: '60%',
	width: '100%',
	height: '100%',

	'& img': {
		height: '100% !important',
	},
});
