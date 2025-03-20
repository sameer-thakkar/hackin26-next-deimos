import { css } from '@headout/pixie/css';

export const listItemStyles = css({
	display: 'flex',
	alignItems: 'start',
	gap: 'space.6',
	whiteSpace: 'wrap',
	position: 'relative',
	paddingLeft: 'space.10',

	_before: {
		content: '""',
		position: 'absolute',
		top: '[0.5rem]',
		left: '0',
		height: '[4px]',
		width: '[4px]',
		background: 'semantic.text.grey.2',
		borderRadius: 'radius.2',
	},
});
