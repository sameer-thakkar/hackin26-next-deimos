import { css } from '@headout/pixie/css';

export const bannerContainer = css({
	width: 'auto',
	maxWidth: '[75rem]',
	margin: '0 token(spacing.space.16)',
	borderRadius: 'radius.12',
	position: 'relative',
	minHeight: '[24.125rem]',
	marginBottom: 'space.48 !important',
	border: '1px solid rgba(252, 230, 234, 1)',
	background:
		'radial-gradient(97.12% 293.35% at 0% 7.31%, #FFF7D9 0%, #FFFFFF 100%)',
	'@media (min-width: 768px)': {
		borderRadius: 'radius.16',
		width: '100%',
		margin: '0 auto',
		minHeight: '[13.125rem]',
		overflow: 'hidden',
	},

	'@media (max-width: 768px)': {
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: 'core.grey.200',
		background: 'linear-gradient(0deg, #FFFCF5, #FFFCF5), #D9D9D9',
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
	padding: '17px 12px',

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
	marginTop: '[27px]',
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
	margin: '0 !important',
	textAlign: 'center !important',
	'@media (min-width: 768px)': {
		margin: 'token(spacing.space.8) 0 token(spacing.space.4) 0 !important',
		textAlign: 'left !important',
	},
	'@media (max-width: 768px)': {
		padding: '0 13px',
	},
});

export const subtitle = css({
	textAlign: 'center !important',
	'@media (min-width: 768px)': {
		marginBottom: 'space.12',
		width: 'fit-content',
		textAlign: 'left !important',
	},
	'@media (max-width: 768px)': {
		padding: '0 13px',
		marginBottom: 'space.24',
		marginTop: 'space.2',
	},
});

export const ctaButton = css({
	boxShadow: '-0.0625rem -0.4375rem 1.25rem 0px rgba(158, 19, 86, 0.30)',
	marginTop: '[206px]',
	zIndex: 4,

	'@media (max-width: 768px) and (min-width: 481px)': {
		marginTop: '[255px]',
	},
	'@media (max-width: 480px) and (min-width: 401px)': {
		marginTop: '[243px]',
	},
	'@media (max-width: 768px)': {
		color: 'core.grey.900',
		borderRadius: 'radius.8',
	},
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
	height: '[21.38rem]',
	position: 'absolute',
	bottom: 0,
	borderBottomRightRadius: 'inherit',
	borderBottomLeftRadius: 'inherit',

	'@media (max-width: 768px) and (min-width: 401px)': {
		bottom: '[18px]',
	},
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

export const riveBlendingBG = css({
	position: 'absolute',
	bottom: 0,
	left: 0,
	width: '100%',
	height: '[100px]',
	background:
		'linear-gradient(0deg, #660131 37.51%, rgba(102, 1, 49, 0.00) 100%);',
	zIndex: 2,
	borderRadius: '0 0 token(spacing.space.12) token(spacing.space.12)',
});
