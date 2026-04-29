import { css } from '@headout/pixie/css';

export const carouselOverrideStyles = {
	root: { gap: '0' },
	headerRow: { display: 'none' as const },
	swiperOverrideStyles: {
		wrapper: { gap: 'space.16', paddingRight: 'space.16' },
	},
};

export const styles = {
	// ─── Mobile ───────────────────────────────────────────────────────────────
	aboutHeadoutContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.20',
		marginBottom: 'space.64',
	}),
	aboutHeadoutTitle: css({
		paddingX: 'space.16',
	}),
	aboutHeadoutTitleText: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.grey.1',
	}),
	firstCard: css({
		marginLeft: 'space.16',
	}),
	card: css({
		display: 'grid',
		gridTemplateAreas: '"stack"',
		gridTemplateRows: '[250px]',
		gridTemplateColumns: '[283px]',
		'& > *': {
			gridArea: 'stack',
		},
		width: '[283px]',
		height: '[250px]',
		borderRadius: 'radius.20',
		overflow: 'hidden',
	}),
	cardImage: css({
		width: '[100%]',
		height: '[100%]',
		objectFit: 'cover',
		display: 'block',
		'& img': {
			width: '[100%]',
			height: '[100%]',
			objectFit: 'cover',
			display: 'block',
		},
	}),
	cardContent: css({
		display: 'flex',
		flexDirection: 'column',
		padding: 'space.16',
		gap: 'space.4',
		overflow: 'hidden',
	}),
	cardContentTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.white',
	}),
	cardContentDescription: css({
		textStyle: 'para.regular',
		color: 'semantic.text.white',
	}),

	// ─── Desktop ──────────────────────────────────────────────────────────────
	desktopContainer: css({
		width: '100%',
		maxWidth: '[1200px]',
		marginX: 'auto',
		paddingX: '0',
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.24',
	}),
	desktopSectionTitle: css({
		textStyle: 'display.xs',
		color: 'semantic.text.grey.1',
	}),
	desktopCardsGrid: css({
		display: 'flex',
		flexDirection: 'row',
		gap: 'space.32',
		width: '100%',
	}),
	desktopCardsLeft: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.32',
	}),
	desktopCardsTopRow: css({
		display: 'flex',
		flexDirection: 'row',
		gap: 'space.32',
	}),
	desktopCard: css({
		position: 'relative',
		width: '[370px]',
		height: '[263px]',
		borderRadius: 'radius.20',
		overflow: 'hidden',
	}),
	desktopGuestsCard: css({
		position: 'relative',
		width: '[396px]',
		height: '[502px]',
		borderRadius: 'radius.20',
		overflow: 'hidden',
	}),
	desktopGuestsGradientOverlay: css({
		position: 'absolute',
		inset: 0,
		background: '[linear-gradient(135deg,_#E3157E_0%,_#8F7EFF_100%)]',
		opacity: 0.55,
		zIndex: 1,
		pointerEvents: 'none',
	}),
	desktopCardTextOverlay: css({
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		padding: '[24px]',
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.4',
		zIndex: 2,
	}),
	desktopCardTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.white',
	}),
	desktopCardDescription: css({
		textStyle: 'para.medium',
		color: 'semantic.text.white',
	}),
	desktopCardDescriptionConstrained: css({
		maxWidth: '[274px]',
	}),
	desktopCardBgImage: css({
		width: '[100%]',
		height: '[100%]',
		objectFit: 'cover',
		display: 'block',
		'& img': {
			width: '[100%]',
			height: '[100%]',
			objectFit: 'cover',
			display: 'block',
		},
	}),
	desktopTrustpilotWrapper: css({
		gridArea: 'trustpilot',
		position: 'relative',
		width: '[772px]',
		height: '[207px]',
		borderRadius: 'radius.20',
		overflow: 'hidden',
	}),
	desktopTrustpilotText: css({
		textStyle: 'para.regular',
		color: 'semantic.text.white',
		maxWidth: '[274px]',
	}),
	desktopTrustpilotOverlay: css({
		paddingBottom: '[0px]',
		maxWidth: '264px',
		gap: '0',
		'& > *:last-child': {
			marginTop: '[-4px]',
		},
	}),
	trustpilotBadge: css({
		maxWidth: '[164px]',
		'& > div > div': {
			'@media (min-width: 768px)': {
				width: '[164px]',
				marginTop: '[0]',
			},
		},
	}),
};
