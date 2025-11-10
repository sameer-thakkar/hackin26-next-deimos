import { sva } from '@headout/pixie/css';

export const sortingDropdownStyles = sva({
	slots: ['content', 'item'],
	base: {
		content: {
			backgroundColor: 'core.primary.white',
			paddingY: '0',
			paddingX: '0 !important',
			borderRadius: 'radius.12',
			boxShadow: 'shadow.level.1',
			minWidth: '[254px]',
			zIndex: 1000,
		},
		item: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingX: 'space.16',
			paddingY: 'space.12',
			minHeight: '[44px]',
			cursor: 'pointer',
			outline: 'none',
			boxShadow: 'none',
			userSelect: 'none',
			transition: 'background-color 0.15s ease',
			width: '[100%]',
			_hover: {
				backgroundColor: 'core.grey.100',
				outline: 'none',
				border: 'none',
				boxShadow: 'none',
			},
			_focusVisible: {
				backgroundColor: 'core.grey.100',
				outline: 'none !important',
			},
			'&[data-highlighted]': {
				backgroundColor: 'core.grey.100',
			},
			'&[data-selected="true"]': {
				backgroundColor: 'core.grey.200',
			},
		},
	},
});
