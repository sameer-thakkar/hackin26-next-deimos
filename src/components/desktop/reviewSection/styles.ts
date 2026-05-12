import { css } from '@headout/pixie/css';

export const reviewModalStyles = () => ({
	modalContent: css({
		display: 'flex',
		flexDirection: 'column',
		padding: 'space.0',
		overflow: 'hidden',
	}),
	header: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 'space.20',
		borderBottomWidth: '1px',
		borderBottomStyle: 'solid',
		borderBottomColor: 'core.grey.200',
	}),
	content: css({
		flex: 1,
		overflowY: 'auto',
		padding: 'space.20',
	}),
});
