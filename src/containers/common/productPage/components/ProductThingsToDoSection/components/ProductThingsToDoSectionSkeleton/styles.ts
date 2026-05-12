import { cva } from '@headout/pixie/css';

export const rootStyles = cva({
	base: {
		width: '100%',
		maxWidth: '[75rem]',
		minWidth: '[62.5rem]',
		margin: '[4.5rem auto 0 auto]',
		_mobile: {
			minWidth: 'unset',
			marginTop: '[3rem]',
			paddingX: '[0]',
			marginX: '-space.16',
		},
	},
});
