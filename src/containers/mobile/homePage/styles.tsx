import { css } from '@headout/pixie/css';

/** Descendant text styles for sections rendered inside the feed (e.g. city cards, promos). */
export const homePageWrapperStyles = css({
	'& .view-all-text': {
		textStyle: 'ui.label.small.heavy',
		color: 'semantic.text.grey.2',
	},
	'& .heading-text': {
		textStyle: 'heading.small',
		color: 'semantic.text.grey.2',
	},
	'& .heading-desc-text': {
		textStyle: 'ui.label.small',
		color: 'semantic.text.grey.3',
	},
	'& .feed-elements-heading.headout-picks-title': {
		marginTop: 'space.48',
	},
	'& .image-promo-container': {
		margin: 'space.16',
		display: 'flex',
		justifyContent: 'center',
	},
});

export const styledHeadingStyles = css({
	padding: '0 token(spacing.space.16)',
	marginBottom: 'space.24',
	maxWidth: '75%',
});
