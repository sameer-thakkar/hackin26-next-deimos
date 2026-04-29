import { css } from '@headout/pixie/css';

export const styles = {
	// ─── Mobile ───────────────────────────────────────────────────────────────
	howItWorksContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.20',
		paddingX: 'space.16',
		marginBottom: 'space.64',
		scrollMarginTop: '[92px]',
	}),
	howItWorksTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
	}),
	howItWorksContent: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.20',
	}),
	howItWorksContentItemContainer: css({
		display: 'flex',
		gap: 'space.12',
	}),
	howItWorksContentItemIconContainer: css({
		alignSelf: 'flex-start',
		border: '0.5px solid #44444433',
		borderRadius: 'radius.6',
		padding: 'space.8',
		width: '[36px]',
		height: '[36px]',
	}),
	howItWorksContentItemContent: css({}),
	howItWorksContentItemContentTitle: css({
		textStyle: 'ui.label.small.heavy',
		color: 'semantic.text.grey.3',
		marginBottom: 'space.2',
	}),
	howItWorksContentItemContentSubtitle: css({
		textStyle: 'subheading.large',
		color: 'semantic.text.grey.2',
		marginBottom: 'space.4',
	}),
	howItWorksContentItemContentDescription: css({
		textStyle: 'para.regular',
		color: 'semantic.text.grey.2',
	}),

	// ─── Desktop ──────────────────────────────────────────────────────────────
	desktopContainer: css({
		width: '100%',
		maxWidth: '[1200px]',
		marginX: 'auto',
		paddingX: '0',
		scrollMarginTop: '[122px]',
	}),
	desktopInner: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.24',
	}),
	desktopSectionTitle: css({
		textStyle: 'display.xs',
		color: 'semantic.text.grey.1',
	}),
	desktopStepsRow: css({
		display: 'grid',
		gridTemplateColumns: 'repeat(3, 1fr)',
		gap: 'space.24',
	}),
	desktopStepItem: css({
		display: 'flex',
		flexDirection: 'row',
		gap: 'space.16',
	}),
	desktopStepItemText: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.2',
	}),
	desktopStepIconWrapper: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: '[46px]',
		height: '[46px]',
		borderRadius: 'radius.12',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		backgroundColor: 'semantic.surface.light.white',
		flexShrink: 0,
	}),
	desktopStepLabel: css({
		textStyle: 'ui.label.regular.heavy',
		color: 'semantic.text.grey.3',
		textTransform: 'uppercase',
	}),
	desktopStepTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
	}),
	desktopStepDescription: css({
		textStyle: 'para.large',
		color: 'semantic.text.grey.2',
		paddingTop: '1px',
	}),
};
