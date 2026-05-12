import { css } from '@headout/pixie/css';

export const desktopSectionContainerStyles = css({
	marginY: '[4.5rem]',
});

export const desktopCardListStyles = css.raw({
	flexDirection: 'column',
	gap: '[3rem]',
});

export const mobileSectionContainerStyles = css({
	marginTop: '[3rem]',
	position: 'relative',
});

export const mobileSectionContainerHiddenStyles = css({
	marginTop: '[3rem]',
	position: 'relative',
	display: 'none',
});

export const mobileContentStyles = css.raw({
	flexDirection: 'column',
});
