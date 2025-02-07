import { css } from '@headout/pixie/css';

export const pageWrapperStyles = css({
	padding: '32px 120px',
});
export const pageWrapperMwebStyles = css({
	padding: '0',
});

export const sectionHeadingStyles = css({
	textStyle: 'Semantics/Heading/Regular',
	color: 'semantic.text.grey.2',
});

export const sectionHeadingMwebStyles = css({
	paddingLeft: 'space.16',
	textStyle: 'Semantics/Heading/Regular',
	color: 'semantic.text.grey.2',
});

export const selectionFieldsWrapperStyles = css({
	display: 'flex',
	gap: 'space.16',
	alignItems: 'center',
	marginTop: 'space.12',
});

export const selectionFieldsMwebWrapperStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	marginTop: 'space.12',
	borderBottom: '1px solid #E2E2E2',
	paddingLeft: 'space.16',
	paddingRight: 'space.16',
	gap: 'space.16',
});

export const delimiterStyles = css({
	width: '4px',
	height: '4px',
	borderRadius: '50%',
	backgroundColor: 'semantic.dividers.dark',
	marginTop: 'space.4',
});

export const delimiterMwebStyles = css({
	width: '1px',
	height: '32px',
	backgroundColor: 'semantic.dividers.dark',
});

export const selectionValueWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.8',
	marginTop: 'space.4',
});

export const selectionValueWrapperMwebStyles = css({
	display: 'flex',
	alignItems: 'center',
	marginTop: 'space.4',
	gap: 'space.16',
	flex: 1,
});

export const mwebSelectionValueContainerStyles = css({
	display: 'flex',
	gap: 'space.4',
	justifyContent: 'space-between',
	width: '100%',
});

export const selectionFieldStyles = css({
	border: '1px solid #E2E2E2',
	rounded: 'radius.8',
	padding: '8px 12px',
	backgroundColor: '#ffffff',
	cursor: 'pointer',
	display: 'flex',
	alignItems: 'center',
	gap: 'space.20',
});

export const selectionFieldMwebStyles = css({
	padding: '8px 12px',
	cursor: 'pointer',
	display: 'flex',
	alignItems: 'center',
	gap: 'space.20',
});

export const selectionValueStyles = css({
	textStyle: 'Semantics/UI Label/Large',
	color: 'semantic.text.grey.2',
});

export const selectionValueMwebStyles = css({
	textStyle: 'Semantics/UI Label/Regular/Heavy',
	color: 'semantic.text.grey.2',
});

export const selectionFieldHeading = css({
	textStyle: 'Semantics/UI Label/Small',
	color: 'semantic.text.grey.3',
});

export const subheadingStyles = css({
	textStyle: 'Semantics/UI Label/Regular',
	color: 'semantic.text.grey.3',
	marginTop: 'space.6',
	marginBottom: 'space.32',
});

export const subheadingMwebStyles = css({
	textStyle: 'Semantics/UI Label/Regular',
	color: 'semantic.text.grey.3',
	marginTop: 'space.6',
	marginBottom: 'space.32',
	paddingLeft: 'space.16',
});

export const seatmapSelectionWrapperStyles = css({
	marginTop: '42px',
	width: '100%',
});

export const seatmapWrapper = css({
	padding: '0 24px 24px 24px !important',
});

export const seatmapSelectionWrapperMwebStyles = css({
	marginTop: '16px',
	width: '100%',
});

export const tourListStyles = css({
	display: 'flex',
	gap: 'space.16',
});

export const sectionFieldMobileStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.16',

	'& .icon-heading-wrapper': {
		display: 'flex',
		alignItems: 'center',
		gap: 'space.6',

		'& .heading': {
			textStyle: 'Misc/Overline',
			color: 'semantic.text.grey.3',
			textDecoration: 'uppercase',
		},
	},
});

export const headingIconWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.6',
});

export const mwebHeadingStyles = css({
	textStyle: 'Semantics/Subheading/Small',
	color: 'semantic.text.grey.3',
	textTransform: 'uppercase',
});

export const mwebBottombarStyles = css({
	padding: '12px 24px',
	boxShadow: '0px -1px 8px 0px #11111114',
	position: 'fixed',
	bottom: 0,
	width: '100%',
	backgroundColor: '#ffffff',
});

export const paddingWrapperStyles = css({
	paddingBottom: '84px',
	display: 'flex',
	gap: 'space.16',
});
