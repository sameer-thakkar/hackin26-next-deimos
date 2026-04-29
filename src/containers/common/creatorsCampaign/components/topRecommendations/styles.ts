import { css } from '@headout/pixie/css';

export const styles = {
	container: css({
		width: '100%',
		minWidth: '[1200px]',
		maxWidth: '[1200px]',
		marginX: 'auto',
		'& .feed-section-header-title': {
			textStyle: 'display.xs',
			color: 'semantic.text.grey.1',
		},
	}),
	carouselWrapper: css({
		marginTop: '[-10px]!',
	}),
};
