import { css } from '@headout/pixie/css';

export const styles = {
	// ─── Mobile ───────────────────────────────────────────────────────────────
	container: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.20',
		paddingX: 'space.16',
		marginBottom: 'space.64',
	}),
	title: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
	}),
	grid: css({
		display: 'grid',
		gridTemplateColumns: '[1fr 1fr]',
		columnGap: 'space.16',
		rowGap: 'space.20',
		'@media (min-width: 768px)': {
			gridTemplateColumns: '[1fr 1fr 1fr]',
		},
	}),

	// ─── Desktop ──────────────────────────────────────────────────────────────
	desktopContainer: css({
		width: '100%',
		maxWidth: '[1200px]',
		marginX: 'auto',
		paddingX: '0',
		display: 'flex',
		flexDirection: 'column',
		gap: '[18px]',
		'& .feed-section-header-title': {
			textStyle: 'display.xs',
			color: 'semantic.text.grey.1',
		},
	}),
	desktopGrid: css({
		display: 'flex',
		flexDirection: 'row',
		gap: '[24px]',
		overflowX: 'auto',
		paddingTop: 'space.4',
		paddingBottom: 'space.4',
		scrollSnapType: '[x mandatory]',
		'&::-webkit-scrollbar': {
			display: 'none',
		},
		scrollbarWidth: 'none',
		'& > *': {
			flexShrink: 0,
			width: '[180px]',
			scrollSnapAlign: '[start]',
		},
	}),
};
