import { css } from '@headout/pixie/css';

export const cityPageWrapper = css({
	position: 'relative',
	top: '-space.10',
});

export const searchBarOverrideStyles = css({
	marginInline: 'space.16 !important',
	top: '[-30px] !important',
});

export const breadCrumbContainerStyles = css({
	paddingBlockEnd: 'space.16',
	paddingInline: 'space.16',
});

export const longFormWrapperStyles = css({
	'@media (max-width: 768px)': {
		padding: '0 1rem 3rem !important',
	},
});
