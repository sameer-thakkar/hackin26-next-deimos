import { css } from '@headout/pixie/css';

export const MapOverlayWrapper = css({
	position: 'fixed',
	height: '100%',
	width: '100%',
	backgroundColor: 'white',
	zIndex: 10000,
	top: 0,
	left: 0,

	'& .header-title': {
		textStyle: 'Semantics/Heading/Regular',
		textAlign: 'center',
		width: '100%',
	},
});

export const MapSectionWrapper = css({
	position: 'absolute',
	bottom: '6rem',
	padding: '1.5rem',
	width: '100%',
	zIndex: 400,
});

export const MapDetailsContent = css({
	width: '100%',
	height: '100%',
	padding: '1.25rem',
	backgroundColor: 'white',
	position: 'relative',
	zIndex: 10,
	boxShadow: '0 2.5px 12.5px 0 rgba(0, 0, 0, 0.08)',
	display: 'flex',
	flexDirection: 'column',
	borderRadius: '0.25rem',

	'& p': {
		margin: 0,
	},

	'& .details-content-address p': {
		fontSize: '0.875rem',
		textAlign: 'left',
	},

	'& svg': {
		width: '0.9375rem',
	},
});

export const detailsContentMarkerStyles = css({
	margin: '0.25rem 0.625rem 0',
	display: 'flex',
	alignItems: 'flex-start',

	'& svg': {
		marginTop: '0.375rem',
		marginRight: '0.5rem',
		width: '0.9375rem',
		minWidth: '0.9375rem',
		height: '0.9375rem',
	},
});

export const ViewInMapsWrapper = css({
	color: 'semantic.text.linkblue',
	marginLeft: 'auto',
	display: 'flex',
	alignItems: 'center',
	fontWeight: '400',
});

export const MapsIconSvgWrapper = css({
	display: 'inline-block',
	height: '0.875rem',
	width: '0.875rem',
	marginRight: '0.625rem',

	'& svg': {
		fill: 'semantic.text.linkblue',
		height: '100%',
		width: '100%',
	},
});
