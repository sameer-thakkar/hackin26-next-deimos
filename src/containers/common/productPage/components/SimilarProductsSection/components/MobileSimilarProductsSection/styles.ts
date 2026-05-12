import { css } from '@headout/pixie/css';

export const mobileSectionContainerStyles = css({
	marginTop: '[3rem]',
	position: 'relative',
});

export const mobileSectionContainerHiddenStyles = css({
	marginTop: '[3rem]',
	position: 'relative',
	display: 'none',
});

export const mobileSectionHeaderStyles = css({
	marginBottom: '[0.75rem]',
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'space-between',
	alignItems: 'center',
});

export const mobileSectionTitleStyles = css({
	textStyle: 'heading.regular',
	maxWidth: '[calc(100vw - 8.25rem)]',
	_mobile: {
		maxWidth: 'unset',
	},
});
