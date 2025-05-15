import { sva } from '@headout/pixie/css';

export const oldCollectionHeaderRecipe = sva({
	slots: ['root', 'content', 'media', 'collectionDescription', 'separator'],
	base: {
		root: {
			display: 'grid',
			gridTemplateAreas: '["content collection-image"]',
			gridTemplateColumns: '[1fr 36.75rem]',
			gridTemplateRows: '[1fr]',
			gridColumnGap: '[0.9375rem]',
			width: '100%',
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			margin: '[token(spacing.space.24) auto 0 auto]',
		},
		content: {
			gridArea: 'content',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
			alignItems: 'flex-start',
		},
		collectionDescription: {
			margin: '[token(spacing.space.12) token(spacing.space.24) 0 0]',
			maxWidth: '[510px]',
			textStyle: 'Semantics/Para/Medium',
			color: 'core.grey.800',
		},
		separator: {
			margin: '[token(spacing.space.16) 0 token(spacing.space.16) 0]',
			border: 'none',
			width: '100%',
			background: 'core.grey.300',
			height: '[0.0625rem]',
		},
		media: {
			gridArea: 'collection-image',
			display: 'flex',
			justifySelf: 'end',
			boxShadow: '0px 12px 40px 20px rgba(0, 0, 0, 0.2)',
			borderRadius: 'radius.8',
			overflow: 'hidden',
			maxHeight: '[18.75rem]',

			'& img': {
				borderRadius: 'radius.8',
				overflow: 'hidden',
			},
			'& video': {
				borderRadius: 'radius.8',
				overflow: 'hidden',
			},
		},
	},
});
