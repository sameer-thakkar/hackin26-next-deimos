import { sva } from '@headout/pixie/css';

export const mobileSortSheetStyles = sva({
	slots: [
		'content',
		'header',
		'headerDragHandle',
		'closeButton',
		'radioGroupRoot',
		'radioItem',
		'radioText',
	],
	base: {
		content: {
			backgroundColor: 'core.primary.white',
			borderTopLeftRadius: 'radius.16',
			borderTopRightRadius: 'radius.16',
			display: 'flex',
			flexDirection: 'column',
			height: '[100%]',
			width: '[100%]',
			overflow: 'hidden',
		},
		header: {
			display: 'flex',
			flexDirection: 'row',
			justifyContent: 'space-between',
			alignItems: 'center',
			paddingLeft: 'space.16',
			paddingRight: 'space.10',
			paddingTop: 'space.12',
			paddingBottom: 'space.8',
			borderBottom: '1px solid',
			borderColor: 'core.grey.200',
			position: 'relative',
		},
		headerDragHandle: {
			position: 'absolute',
			top: 'space.6',
			left: '[50%]',
			transform: 'translateX(-50%)',
			width: '[52px]',
			height: '[6px]',
			backgroundColor: 'core.grey.300',
			borderRadius: 'radius.6',
		},
		closeButton: {
			padding: 'space.0',
			border: 'none',
			background: 'transparent',
			cursor: 'pointer',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			color: 'semantic.text.grey.1',
		},
		radioGroupRoot: {
			display: 'flex',
			flexDirection: 'column',
		},
		radioItem: {
			display: 'flex',
			alignItems: 'center',
			paddingY: 'space.8',
			paddingX: 'space.16',
			width: '[100%]',
			justifyContent: 'space-between',

			_active: {
				backgroundColor: 'semantic.surface.light.grey.2',
			},

			_first: {
				marginTop: 'space.8',
			},

			_last: {
				marginBottom: 'space.24',
			},
		},
		radioText: {
			color: 'semantic.text.grey.2',
		},
	},
	variants: {
		isSafari: {
			true: {
				content: {
					paddingBottom: 'space.32',
				},
			},
		},
	},
});
