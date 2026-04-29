import { css } from '@headout/pixie/css';

export const styles = {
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
	cardImage: css({
		width: '[100%]',
		height: '[100%]',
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
		gap: '0',
	}),
	trustpilotBadge: css({
		maxWidth: '164px',
	}),
	cardContentDescription: css({
		textStyle: 'para.regular',
		color: 'semantic.text.white',
	}),
	trustpilotDescriptionWrapper: css({
		marginTop: '-space.4',
	}),
};
