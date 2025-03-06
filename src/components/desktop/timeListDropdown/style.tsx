// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import PlatformUtils from 'Utils/platformUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

export const triggerStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	width: '100%',
	height: '100%',
	cursor: 'pointer',
	fontSize: 'font.size.15',
	fontWeight: '500',
	fontFamily: 'font.family.hd',
	lineHeight: 'lh.20',
	letterSpacing: 'ls.6',

	'& .select-time-slot': {
		paddingLeft: '0.5rem',
	},

	'& .price-block': {
		display: 'none!',
	},

	'& .core-arrow-wrapper': {
		height: 'unset',
		padding: '1.25rem 0',
		width: 'initial',

		'& svg': {
			height: '0.5313rem',
		},
	},

	'& .time-list-item-container': {
		paddingRight: '2.25rem',
		borderLeft: 'none !important',
		marginLeft: '0 !important',
	},

	'& .from-price-wrapper, & .slot-info, & .time-slot-booster': {
		display: 'none!',
	},

	_focusVisible: {
		outline: '2px solid',
		outlineColor: 'core.primary.purps',
	},
});

export const dropdownContentStyles = css({
	paddingBottom: '1.25rem',
	width: '25rem',
	zIndex: 99,
	minWidth: '100%',
	paddingLeft: 'space.8!',
	maxHeight: '25rem!',
	overflowY: 'auto',

	'& .list-item': {
		width: '100%',
		height: 'unset',
		alignItems: 'center',
		listStyle: 'none',
		border: 'none',

		'& .time-zone': {
			display: 'none',
		},

		_hover: {
			_focusVisible: {
				outline: 'none!',
			},
		},

		_focusVisible: {
			borderRadius: 'radius.4',
		},
	},
});

// firefox has a default border and width for scrollbar, which gives the impression that there is no spacing between dropdown item and scroll.
// hence keeping the default padding for firefox and removing it for other browsers
export const scrollBarPaddingOverride = css({
	paddingRight: `${
		PlatformUtils.isFirefox(
			typeof navigator !== 'undefined' ? navigator.userAgent : '',
		)
			? undefined
			: '0!'
	}`,
});

export const scarcityBoosterStyles = css({
	display: 'flex',
	gap: '12px',
	flexDirection: 'column',

	'& .list-item': {
		border: `1px solid ${colors.GREY.E2}`,
	},
});

export const StyledTimeListDropdown = styled.div<{
	openUpwards?: boolean;
	highlight?: boolean;
	shouldShowScarcityBoosters?: boolean;
}>`
	padding: 0;
	display: grid;

	.core-dropdown {
		width: 25rem;
		height: 3.25rem;
		padding: 0 1rem 0 0.5rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 8px;
		border: 1px solid
			${({ highlight }) =>
				highlight ? colors.DS_WARNING_RED.LIGHT_TONE1 : colors.GREY.E2};
		background-clip: padding-box;
		position: relative;

		&:hover {
			box-shadow: 0 3px 4px ${colors.GREY.F3};
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 2.5rem;
		grid-row-gap: 0.75rem;

		.time-list-item-container {
			margin: 0.3125rem 0;
			border: 0.0625rem solid ${colors.GREY.E2};
			border-radius: 6px;
			height: initial;
			min-height: initial;

			&.active {
				border: 0.0625rem solid ${colors.PURPS_LEVEL[10]};
				background: ${colors.PURPS_LEVEL[10]};
			}

			.time-availability {
				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 0.9375rem;
					line-height: 1.25rem;
					color: ${colors.GREY['44']};

					&.active {
						color: ${colors.PURPS};
					}
				}
			}
		}
	}
`;

export const TimeSelectionWrapper = styled.div<{
	isSingleTimeSingleTour: boolean;
}>`
	display: grid;
	grid-template-columns: ${({ isSingleTimeSingleTour }) =>
		isSingleTimeSingleTour ? '1fr' : 'auto auto'};
	justify-content: space-between;
	align-items: center;
`;
