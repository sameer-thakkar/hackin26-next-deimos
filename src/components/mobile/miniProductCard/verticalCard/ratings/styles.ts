import { sva } from '@headout/pixie/css';

export const ratingStyles = sva({
	slots: ['container', 'ratingValue', 'ratingCount'],
	base: {
		container: {
			display: 'grid',
			gridTemplateColumns: 'auto auto',
			alignItems: 'center',
		},
		ratingValue: {
			textStyle: 'ui.label.small.heavy',
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			color: 'semantic.text.candy',
			columnGap: '2px',
			textTransform: 'uppercase',
		},
		ratingCount: {
			color: 'semantic.text.candy',
			marginLeft: '0.125rem',
			textTransform: 'uppercase',
			textStyle: 'ui.label.small',
		},
	},
});
