import { css } from '@headout/pixie/css';

export const qrCode = css({
	width: '[5.625rem]',
	height: '[5.625rem]',
	overflow: 'hidden',
});

export const divider = css({
	width: '[2px]',
	height: '[7.9375rem]',
	border: 'none',
	backgroundImage:
		'linear-gradient(180deg, rgba(255, 0, 122, 0) 0%, rgba(255, 0, 122, 0.5) 47%, rgba(255, 0, 122, 0) 100%)',
});

export const container = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
	gap: 'space.12',
	padding: 'space.12',
	width: '[100%]',
	maxWidth: '[470px]',
	background: 'core.primary.white',
	borderRadius: 'radius.12',
	marginTop: 'space.8',
});

export const leftSectionAppNudge = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
});

export const qrCodeContainer = css({
	height: '[172px]',
	width: '[421px]',
	position: 'relative',
});

export const qrCodeLinksContainer = css({
	backgroundColor: 'white',
	height: '[72px]',
	position: 'absolute',
	bottom: 0,
	left: 0,
	right: 0,
	borderRadius: '[15px]',
});

export const qrCodeImage = css({
	position: 'absolute',
	left: '[18px]',
	bottom: '0px',
});

export const qrCodeLinks = css({
	display: 'flex',
	flexDirection: 'row',
	gap: 'space.6',
	position: 'absolute',
	right: 'space.20',
	height: '100%',
	justifyContent: 'center',
	alignItems: 'center',
});

export const nudgeButton = css({
	position: 'absolute',
	bottom: '[17px]',
	right: '[30px]',
	pointerEvents: 'none',
	height: '[36px]',
	width: '[100px]',
});

export const qrCodeImageContainer = css({
	position: 'relative',
});

export const exitIntentQRContainer = css({
	width: '[380px] !important',
});
