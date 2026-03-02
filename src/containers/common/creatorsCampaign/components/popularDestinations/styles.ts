import { css } from '@headout/pixie/css';

export const styles = {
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
};
