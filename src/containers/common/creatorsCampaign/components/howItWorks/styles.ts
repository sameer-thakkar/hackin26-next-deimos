import { css } from '@headout/pixie/css';

export const styles = {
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
};
