import { css } from '@headout/pixie/css';

export const dialogPopupContainer = css({
	borderRadius: '[24px]',
	maxWidth: '[890px]',
	maxHeight: '[414px]',
	padding: '0',
	width: '100%',
	position: 'relative',
	transition: 'all 0.3s ease',
	boxShadow:
		'0 token(spacing.space.4) token(spacing.space.20) rgba(0, 0, 0, 0.15)',
	background: 'core.primary.white',
	overflow: 'hidden',
});

export const dialogPopupVisible = css({
	transform: 'translateY(0)',
	opacity: 1,
});

export const dialogPopupHidden = css({
	transform: 'translateY(20px)',
	opacity: 0,
});

export const dialogCloseButton = css({
	position: 'absolute',
	top: 'space.16',
	right: 'space.16',
	background: 'none',
	border: 'none',
	cursor: 'pointer',
	padding: 'space.4',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	zIndex: 10,
});

export const dialogPopupContent = css({
	maxWidth: '[500px]',
	display: 'flex',
	flexDirection: 'column',
	padding: 'space.24',
	zIndex: 2,
});

export const dialogFlexContainer = css({
	display: 'flex',
	alignItems: 'flex-start',
	justifyContent: 'space-between',
	gap: 'space.16',
	padding: 'space.24',
});

export const dialogGradientTopSection = css({
	background:
		'radial-gradient(97.12% 293.35% at 0% 7.31%, #FFF7D9 0%, #FFFFFF 100%)',
	position: 'relative',
	borderRadius: '24px 24px 0 0',
	marginBottom: '-space.2',
});

export const dialogDiscountTag = css({
	top: '-space.6',
	left: 'space.32',
	display: 'flex',
	height: '[1.875rem]',
	gap: 'space.8',
	maxWidth: 'fit-content',
	alignItems: 'center',
	padding: '(token(spacing.space.6) token(spacing.space.8))',
	borderRadius: 'radius.8',
	background: 'linear-gradient(180deg, #cc0062 0%, #660031 100%)',
	color: 'core.primary.white',
});

export const dialogLogo = css({
	width: '[6.25rem]',
	height: '[1.875rem]',
	objectFit: 'contain',
});

export const dialogStepsContainer = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.6',
	marginTop: 'space.12',
	marginBottom: 'space.24',
});

export const dialogStepItem = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.8',
});

export const dialogIconContainer = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	width: '[1.25rem]',
	height: '[1.25rem]',
});

export const dialogQrCodeContainer = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	gap: 'space.6',
});

export const dialogQrCode = css({
	width: '[5.625rem]',
	height: '[5.625rem]',
	overflow: 'hidden',
});

export const dialogFlexDisplay = css({
	display: 'flex',
	alignItems: 'center',
});

export const dialogDiscountTagPadding = css({
	paddingBottom: 'space.4',
});

export const dialogRiveContainer = css({
	height: '[378px]',
	width: '[380px]',
	alignSelf: 'flex-end',
	zIndex: 2,
	scale: '1.11',
});

export const textTitleStyle = css({
	marginTop: 'space.8',
});

export const DWEB_LEFT_BOTTOM_SECTION_BG = css({
	position: 'absolute !important',
	bottom: 0,
	filter: 'blur(50px)',
	backgroundColor: 'rgba(255, 229, 240, 1)',
	left: 0,
	width: '[478px]',
	height: '[105px]',
});

export const DWEB_RIGHT_SECTION_BG = css({
	position: 'absolute !important',
	top: 0,
	left: '56%',
	width: '[100%]',
	height: '[100%]',

	'& img': {
		height: '100% !important',
	},
});
