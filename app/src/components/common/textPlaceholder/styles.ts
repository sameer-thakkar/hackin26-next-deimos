import { css } from '@headout/pixie/css';

export const placeholder = css({
	height: 'auto',
	backgroundColor: 'semantic.surface.light.grey.2',
	animation: 'textShimmer 1s infinite',
	background:
		'linear-gradient(to right, #e6e6e6 5%, #cccccc 25%, #e6e6e6 35%)',
	backgroundSize: '1000px 100%',
});
