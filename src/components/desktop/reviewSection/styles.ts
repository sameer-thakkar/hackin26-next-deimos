import { sva } from '@headout/pixie/css';

export const reviewModalStyles = sva({
	slots: ['modalContent', 'header', 'content'],
	base: {
		modalContent: {
			display: 'flex',
			flexDirection: 'column',
			padding: '[0!]',
			borderRadius: 'radius.8!',
		},
		header: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingY: 'space.6',
			paddingX: 'space.24',
			borderBottom: '1px solid',
			borderColor: 'core.grey.200',
			flexShrink: 0,
		},
		content: {
			flex: 1,
			overflowY: 'auto',
			padding: 'space.24',
		},
	},
});
