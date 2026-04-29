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
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 'space.16',
		'& picture': {
			display: 'flex',
			justifyContent: 'center',
		},
		'& img': {
			maxWidth: '100%',
			height: 'auto',
			display: 'block',
			margin: '0 auto',
		},
	}),
	title: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
		marginBottom: 'space.4',
		'&&': {
			textAlign: 'center',
		},
		'@media (min-width: 1200px)': {
			textStyle: 'heading.large',
		},
	}),
	subtitle: css({
		textStyle: 'para.regular',
		color: 'semantic.text.grey.2',
		marginBottom: 'space.24',
		'&&': {
			textAlign: 'center',
		},
		'@media (min-width: 1200px)': {
			textStyle: 'para.medium',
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

	// ─── Desktop Modal ────────────────────────────────────────────────────────
	desktopContent: css({
		position: 'relative',
		padding: 'space.24',
	}),
	desktopHeaderRow: css({
		position: 'absolute',
		top: '[4px]',
		right: '0',
	}),
	desktopSubtitleError: css({
		paddingX: '[22px]',
	}),
	desktopSubtitleSuccess: css({
		paddingX: '[43.5px]',
	}),
};
