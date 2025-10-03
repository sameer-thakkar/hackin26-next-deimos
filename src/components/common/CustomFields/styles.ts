import { css } from '@headout/pixie/css';

export const styles = {
	headingBlock: (addExtraMargin?: boolean) =>
		css({
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.4',
			marginTop: addExtraMargin ? 'space.96' : '0',
		}),

	formWrapper: css({
		zIndex: '2',
		marginTop: 'space.32',
		marginBottom: '15px',
	}),

	formWrapperMobile: css({
		marginTop: 'space.12',
	}),

	formGrid: css({
		display: 'grid',
		gridTemplateColumns: 'repeat(2, 1fr)',
		rowGap: 'space.40',
		columnGap: 'space.16',
	}),

	dropdownTrigger: css({
		border: '1px solid',
		borderRadius: 'radius.8',
		backgroundColor: 'semantic.surface.light.white',
		transition: 'border-color 0.2s',
		position: 'relative',
		boxSizing: 'border-box',
		outline: 'none',
		paddingX: 'space.12',
		paddingY: '19px',
		paddingRight: 'space.12',
		borderColor: 'semantic.dividers.dark',
		width: '100%',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		textStyle: 'ui.label.large',
		color: 'core.grey.700',
		marginTop: 'space.12',
		minHeight: '56px',
	}),

	dropdownListItem: css({
		paddingY: 'space.14',
		paddingX: 'space.16',
		backgroundColor: 'semantic.surface.light.white',
		textStyle: 'ui.label.medium',
		width: '100%',
		outline: 'none',
		textAlign: 'left',
		cursor: 'pointer !important',

		'&:hover': {
			backgroundColor: 'semantic.surface.light.grey.2',
			outline: 'none !important',
		},
	}),

	errorStyles: css({
		borderColor: 'semantic.surface.dark.error',
	}),

	searchContainer: css({
		padding: 'space.12',
		borderBottom: '1px solid',
		borderColor: 'semantic.dividers.light',
	}),

	searchInput: css({
		width: '100%',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		borderRadius: 'radius.6',
		padding: 'space.8',
		fontSize: 'fontSize.14',
		outline: 'none',

		'&:focus': {
			borderColor: 'semantic.focus.primary',
		},
	}),

	noResults: css({
		padding: 'space.16',
		textAlign: 'center',
		borderTop: '1px solid',
		borderColor: 'semantic.dividers.light',
	}),
};
