import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledPlaceholder = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
	padding: 0px 1.6rem 0px 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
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

export const StyledTimeListDropdown = styled.div<{
	openUpwards?: boolean;
	highlight?: boolean;
}>`
	padding: 0;
	display: grid;

	.core-dropdown-wrapper {
		width: 100%;
	}

	.core-dropdown {
		width: 40rem;
		height: unset;
		padding: 0 1.6rem 0 0.8rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 4px;
		border: 1px solid
			${({ highlight }) =>
				highlight ? colors.DS_WARNING_RED.LIGHT_TONE1 : colors.GREY.E2};
		background-clip: padding-box;
		position: relative;

		&:hover {
			box-shadow: 0 3px 4px ${colors.GREY.F3};
		}

		.inner-label {
			position: sticky;
			top: 0;
			z-index: 100;
			background: ${colors.GREY.F8};
			width: 100%;
			font-size: 11px;
			line-height: 14px;
			padding: 12px;
			border-radius: 4px 4px 0 0;
		}

		.list-wrapper {
			position: absolute;
			top: ${({ openUpwards }) => (openUpwards ? 'auto' : '5.75rem')};
			bottom: ${({ openUpwards }) => (openUpwards ? '5.75rem' : 'auto')};
			padding-bottom: ${({ openUpwards }) =>
				openUpwards ? '0' : '2rem'};
			width: 100%;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;

			.list {
				padding: 1.4rem 0.4rem 1.4rem 0;
				box-shadow: 0 0 1px rgba(0, 0, 0, 0.1),
					0 2px 8px rgba(0, 0, 0, 0.1);
				border: 0.5px solid rgba(250, 250, 250, 0.6);
				border-radius: 0.8rem;
			}

			.list-content {
				width: 100%;
				background: ${colors.WHITE};
				overflow: auto;
				box-sizing: border-box;
				left: 0;
				max-height: ${({ openUpwards }) =>
					openUpwards ? '23.5rem' : '40rem'};

				@supports (scrollbar-width: thin) and
					(not (-webkit-appearance: none)) {
					scrollbar-width: thin;
					scrollbar-color: ${colors.GREY.E2} ${colors.GREY.F8};
				}

				@supports (-webkit-appearance: none) {
					&::-webkit-scrollbar {
						width: 0.4rem;
						border-radius: 0.4rem;
					}
					&::-webkit-scrollbar-track {
						background-color: ${colors.GREY.F8};
					}
					&::-webkit-scrollbar-thumb {
						background-color: ${colors.GREY.E2};
						border-radius: 5px;
					}
				}
			}

			.list-item {
				position: relative;
				width: 100%;
				height: unset;
				padding: 0 0.8rem;
				display: flex;
				align-items: center;
				list-style: none;
				border: none;

				.time-zone {
					display: none;
				}
			}
			.list-item:last-child > div {
				border-bottom: none;
			}
		}

		.list {
			.timezone-suffix {
				display: none;
			}
		}

		.selected-list-item {
			display: flex;
			align-items: center;
			width: 100%;
			height: 100%;
			cursor: pointer;

			.price-block {
				display: none;
			}

			.core-arrow-wrapper {
				height: unset;
				padding: 2rem 0;
				width: initial;

				svg {
					height: 0.85rem;
				}
			}

			svg.dropdown-arrow {
				right: 1.5em;
				width: 1.5em;
				height: 1.5em;
			}

			.time-list-item-container {
				padding-right: 3.6em;
				border-left: none !important;
				margin-left: 0 !important;

				.from-price-wrapper {
					display: none;
				}
			}

			.slot-info,
			.time-slot-booster {
				display: none;
			}
		}
	}

	.time-list-item-container {
		display: flex;
		flex-direction: row;
		width: 100%;
		height: unset;
		padding: 2rem 0;
		align-items: center;
		justify-content: flex-start;
		cursor: pointer;

		&.single-time-slot-container {
			padding-left: 2rem;
			padding-right: 2rem;
			padding-top: 0;
			border-bottom: none;
			display: initial;
		}

		.time-availability {
			display: flex;
			flex-direction: column;

			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				text-align: left;
				color: ${colors.GREY['44']};
			}

			.single-time-slot {
				font-size: 1.2rem;
			}

			.seats-left {
				display: flex;
				align-items: center;
				padding-top: 0.2em;

				span {
					font-size: 1.2rem;
					text-align: left;
					color: ${colors.YELLOW};
					display: flex;
					align-items: center;

					svg {
						fill: ${colors.YELLOW};
						width: 1.2em;
						height: 1.2em;
						margin-right: 0.3em;
					}
				}
			}
		}
	}

	.time-list-button-container {
		padding: 0 2em;
		height: 5.8em;
		margin-right: 2.4em;
		display: flex;
		justify-content: center;
		align-items: center;
		border: 0.1em solid ${colors.GREY.DA};
		cursor: pointer;

		&:hover {
			.time {
				color: ${colors.PURPS};
			}
		}

		.time {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.7rem;
			line-height: 2rem;
			text-align: left;
			color: ${colors.GREY['44']};

			&.active {
				color: ${colors.PURPS};
			}
		}

		&.active {
			border: 0.1rem solid ${colors.PURPS};
			border-bottom: 0.4rem solid ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 4rem;
		grid-row-gap: 1.2rem;

		.time-list-item-container {
			margin: 0.5rem 0;
			border: 0.1rem solid ${colors.GREY.E2};
			border-radius: 6px;
			height: initial;
			min-height: initial;

			.time-availability {
				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.5rem;
					line-height: 2rem;
					color: ${colors.GREY['44']};

					&.active {
						color: ${colors.PURPS};
					}
				}
			}

			&.active {
				border: 0.1rem solid ${colors.PURPS_LEVEL[10]};
				background: ${colors.PURPS_LEVEL[10]};
			}
		}
	}
`;
