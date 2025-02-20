import { sva } from '@headout/pixie/css';

export const collectionReviewsModalRecipe = sva({
	slots: ['root', 'content', 'header', 'reviews', 'closeButton'],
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
		header: {
			display: 'flex',
			width: '100%',
			justifyContent: 'space-between',
			alignItems: 'center',
			padding: 'token(spacing.space.12) token(spacing.space.24)',
			textStyle: 'Semantics/Heading/Medium',
			borderBottom: '1px solid token(colors.semantic.dividers.dark)',
			backgroundColor: 'semantic.surface.light.white',
		},
		reviews: {
			padding: '[0 token(spacing.space.24) token(spacing.space.32)]',
			display: 'flex',
			flexDirection: 'column',
			overflowY: 'scroll',
			maxHeight: '[33.6875rem]',
		},
		closeButton: {
			border: 'none',
		},
	},
});
