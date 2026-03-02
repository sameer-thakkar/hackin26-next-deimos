import { css } from '@headout/pixie/css';

export const carouselOverrideStyles = {
	root: { gap: '0' },
	headerRow: { display: 'none' as const },
	swiperOverrideStyles: {
		wrapper: { gap: 'space.16', paddingRight: 'space.16' },
	},
};

export const styles = {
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
		'& > *': {
			gridArea: 'stack',
		},
		width: '[283px]',
		height: '[250px]',
		borderRadius: 'radius.20',
		overflow: 'hidden',
	}),
	cardContent: css({
		display: 'flex',
		flexDirection: 'column',
		padding: 'space.16',
		gap: 'space.4',
	}),
	cardContentTitle: css({
		textStyle: 'heading.medium',
		color: 'semantic.text.white',
	}),
	cardContentDescription: css({
		textStyle: 'para.regular',
		color: 'semantic.text.white',
	}),
};
