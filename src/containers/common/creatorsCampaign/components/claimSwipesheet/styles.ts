import { css } from '@headout/pixie/css';

export const styles = {
	swipesheetContent: css({
		'& > div:first-child': {
			top: '[12px]',
			width: '[30px]',
			height: '[4px]',
			background: 'semantic.icon.grey.disabled.2',
		},
	}),
	container: css({
		width: '[100%]',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		paddingInline: 'space.16',
		paddingTop: '[36px]',
		paddingBottom: 'space.24',
		textAlign: 'center',
	}),
	imagePlaceholder: css({
		width: '100%',
		height: '100%',
		display: 'flex',
		justifyContent: 'center',
		marginBottom: 'space.16',
	}),
	title: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
		marginBottom: 'space.4',
		'&&': {
			textAlign: 'center',
		},
	}),
	subtitle: css({
		textStyle: 'para.regular',
		color: 'semantic.text.grey.2',
		marginBottom: 'space.24',
		'&&': {
			textAlign: 'center',
		},
	}),
	actions: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
		width: '[100%]',
	}),
	button: css({
		width: '[100%]',
	}),
};
