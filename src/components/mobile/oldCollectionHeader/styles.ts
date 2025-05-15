import { sva } from '@headout/pixie/css';

export const oldCollectionHeaderRecipe = sva({
	slots: ['root', 'operatingHourTagWrapper'],
	base: {
		root: {
			marginTop: 'space.32',
			padding: '[0 token(spacing.space.16)]',

			'& .core-read-more-container': {
				paddingBottom: 0,
				marginTop: 'space.16',
				overflow: 'hidden',
				position: 'relative',

				'& .core-read-more-box': {
					overflow: 'hidden',
				},

				'& .core-read-more-text': {
					transform: '[translateY(0) !important]',
					textAlign: '[start !important]',
					background: 'core.primary.white',
					cursor: 'pointer',
					height: '[20px]',
					lineHeight: 'lh.20',
					position: 'absolute',
					width: '100%',

					_before: {
						background:
							'[linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff)]',
						content: '""',
						height: '[60px]',
						pointerEvents: 'none',
						position: 'absolute',
						transform: 'translateY(-100%)',
						width: '100%',
						zIndex: -1,
						left: 0,
					},
				},

				'& .expanded-read-more-text-content': {
					color: 'core.grey.800',
				},
			},
		},
		operatingHourTagWrapper: {
			marginTop: 'space.16',
		},
	},
});
