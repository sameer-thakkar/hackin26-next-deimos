import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';

export const mainContainerDropsMarketing = css({
	display: 'flex',
	flexDirection: 'row',
	background: 'linear-gradient(to right, #FFDDE2, #FFF5EB)',
	height: '100vh',
	width: '100%',
	justifyContent: 'space-between',
});
export const dropsDetailsContainer = css({
	display: 'flex',
	flexDirection: 'column',
	paddingTop: '12.56rem',
	width: '28.875rem',
	marginLeft: '7.5rem',
});
export const headingText = css({
	color: colors.HEADOUT_CANDY.DARK_TONE,
	fontSize: 'font.size.60',
	lineHeight: 'lh.72',
});
export const headingScanText = css({
	color: 'rgba(34, 34, 34, 1)',
	fontSize: 'font.size.17',
	lineHeight: 'lh.20',
	width: '7.37rem',
});
export const downloadContainer = css({
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'space-between',
	alignItems: 'center',
	backgroundColor: 'rgba(255, 255, 255, 1)',
	width: '19.18rem',
	height: '8.25rem',
	borderRadius: '0.75rem',
	paddingLeft: '0.75rem',
	paddingRight: '0.25rem',
	marginTop: '3rem',
});
export const downloadTextContainer = css({});
export const qrContainer = css({
	borderColor: 'rgba(51, 0, 102, 1)',
	borderWidth: '0.625rem',
	height: '7.75rem',
	width: '7.75rem',
	borderRadius: '0.5rem',
});
export const imageContainer = css({
	paddingTop: '10.125rem',
	marginRight: '6.3125rem',
});
export const lineSvg = css({
	width: '7.9375rem',
	height: '0.125rem',
	margin: '0.75rem 0',
	background:
		'linear-gradient( 90deg,rgba(255, 0, 122, 1) 0%,rgba(164, 54, 54, 0) 100% )',
});
export const storeIconContainer = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: 4,
});
export const stepItem = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: 4,
	marginTop: '1rem',
});
export const iconContainer = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	width: '24px',
	height: '24px',
});
export const highlightedText = css({
	fontWeight: 'bold',
	fontSize: 'font.size.17',
	lineHeight: '1rem',
	margin: '0 2px',
	position: 'relative',
});
export const textLineImage = css({
	position: 'absolute',
	bottom: '-4px',
	right: '0',
});
export const stepContainer = css({
	marginTop: '1rem',
	width: '24.875rem',
});
