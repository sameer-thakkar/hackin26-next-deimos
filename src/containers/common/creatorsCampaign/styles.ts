import { css } from '@headout/pixie/css';

export const styles = {
	container: css({
		width: '100%',
		height: '100%',
		backgroundColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.12',
		overflow: 'hidden',
		position: 'relative',
	}),
	sectionsWrapper: css({
		'@media (min-width: 1200px)': {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.96',
			paddingTop: '[62px]',
		},
	}),
};
