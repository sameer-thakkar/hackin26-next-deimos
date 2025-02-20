import { sva } from '@headout/pixie/css';

export const collectionOverviewModalRecipe = sva({
	slots: [
		'root',
		'header',
		'content',
		'sections',
		'highlights',
		'closeButton',
	],
	base: {
		root: {
			'& .core-modal-container': {
				'& .core-modal-content': {
					minWidth: 'unset !important',
					minHeight: 'unset !important',
					maxWidth: '[996px]',
					maxHeight: '[600px]',
					borderRadius: 'radius.20',
					overflow: 'hidden',
				},
			},
		},
		content: {
			width: '100%',
			height: '100%',
			overflow: 'hidden',
		},
		header: {
			display: 'flex',
			width: '100%',
			justifyContent: 'space-between',
			alignItems: 'center',
			padding: 'token(spacing.space.12) token(spacing.space.24)',
			borderBottom: '[1px solid token(colors.semantic.dividers.dark)]',
		},
		sections: {
			padding:
				'[0 token(spacing.space.24) token(spacing.space.24) token(spacing.space.24)]',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.32',
			overflowY: 'scroll',
			maxHeight: '[33.6875rem]',
		},
		highlights: {
			marginLeft: '-space.24',
		},
		closeButton: {
			border: 'none',
		},
	},
});
