import { css } from '@headout/pixie/css';

const layoutBase = {
	maxWidth: '[75rem]',
};

export const sectionSpacing = css.raw({
	marginBlockStart: 'space.64',
});

export const rootStyles = css.raw({ ...layoutBase, gap: 'space.24' });

export const slideStyles = css.raw({
	height: '[18.75rem]',
	borderRadius: 'radius.12',
	overflow: 'hidden',
});

export const skeletonWrapper = css({ ...layoutBase, ...sectionSpacing });
