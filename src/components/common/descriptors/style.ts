/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LongDescriptorsWrapper = styled.div`
	.combo-popup-content .core-popup-slide-body {
		max-height: 90vh;
		height: fit-content;
		overflow-y: auto;

		@supports (height: 90dvh) {
			max-height: 90dvh;
		}
	}
`;

export const DescriptorsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	margin: 0.75rem 0;

	@media (min-width: 768px) {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 1.5rem;
		margin: 1.5rem 0;
	}
`;

export const Descriptor = styled.div`
	display: flex;
	align-items: flex-start;
	gap: 0.625rem;
	height: fit-content;

	/* Single-line title: vertically align icon + label; icon top nudge is for multi-line only */
	&:has(.descriptor-info.no-subtext) {
		align-items: center;

		.descriptor-icon {
			margin-top: 0;
		}
	}

	@media (max-width: 767px) {
		&.is-combo {
			display: grid;
			grid-template-columns: auto 1fr;
			grid-template-areas:
				'icon info'
				'icon action';

			.descriptor {
				&-icon {
					grid-area: icon;
				}

				&-info {
					grid-area: info;
				}

				&-action {
					grid-area: action;
					margin-top: -0.25rem;
					margin-left: 0;
				}
			}
		}
	}

	@media (min-width: 768px) {
		flex: 0 0 calc(50% - 1.5rem);

		&:has(button) > button {
			margin: 0.75rem 1.5rem 0 auto;
		}

		&.is-combo {
			.descriptor-info:not(.no-subtext) {
				margin-top: 0.625rem;
			}
		}
	}
`;

export const IconWrapper = styled.div`
	width: 2.25rem;
	height: 2.25rem;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 0.375rem;
	box-shadow: 0 0 0 0.5px #dedede inset;
	margin-top: 0.1875rem;

	svg,
	> div {
		height: 1.125rem;
		width: 1.125rem;
	}

	@media (max-width: 767px) {
		margin-top: 0;
	}
`;

export const InfoWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.1875rem;

	&.bold-subtext {
		.descriptor {
			&-label {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}

			&-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}
		}
	}

	&.no-subtext {
		align-self: center;
	}

	.descriptor-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS['G3']};
	}

	@media (min-width: 768px) {
		&.no-subtext {
			align-self: center;
		}

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		&.reversed-column {
			flex-direction: column-reverse;
			p {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
				color: ${colors.GREY_DS['G3']};
			}
		}

		&.bold-subtext {
			.descriptor {
				&-label {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
				}

				&-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
					color: ${colors.GREY_DS['G2']};
				}
			}
		}
	}
`;

export const DescriptorTitle = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
`;

export const DescriptorActionTitle = styled.button<{ $labelColor?: string }>`
	display: flex;
	align-items: center;
	gap: 0.125rem;

	.descriptor {
		&-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			${({ $labelColor }) => $labelColor && `color: ${$labelColor};`}
		}

		&-icon {
			margin-top: 0.125rem;
		}
	}

	@media only screen and (min-width: 768px) {
		.descriptor-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}
`;

const DescriptorAction = styled.button`
	flex-shrink: 0;
	display: flex;
	gap: 0.25rem;
	align-items: center;
	justify-content: space-between;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.PURPS};
	margin-left: auto;
	align-self: center;

	svg {
		margin-top: 0.125rem;
		path {
			stroke: ${colors.PURPS};
		}
	}

	@media (min-width: 768px) {
		margin-left: 0;
		align-self: start;
	}
`;

// Combo Table Styles
export const ComboMwebDrawerContainer = styled.div`
	.oh-mweb-tbody {
		padding: 1.5rem 1.5rem 2rem;

		.oh-mweb-tr {
			gap: 3rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			&.active {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}
			td {
				&:last-child {
					.last-entry-time {
						margin-top: 0.125rem;
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
					}
				}
			}
		}
	}

	.drawer-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 1.5rem 0 1rem;
		color: ${colors.GREY_DS.G2};
		height: 2.625rem;

		.oh-name {
			color: ${colors.GREY['22']};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.close-btn {
			padding: 0.3125rem 0 0.3125rem 0.3125rem;
		}
	}

	.drawer-tabs-wrapper {
		overflow-y: hidden;
		position: relative;

		&::after {
			content: ' ';
			display: block;
			position: absolute;
			bottom: 0;
			left: 0;
			height: 1px;
			width: 100%;
			background-color: ${colors.GREY.E2};
		}
	}

	.drawer-tabs {
		display: flex;
		align-items: center;
		padding: 1rem 1.5rem 0 1rem;
		border: none;
		height: 2.875rem;
		overflow-x: auto;
		gap: 1rem;

		scroll-padding: 1rem;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: auto;
		scrollbar-width: none;
	}

	.drawer-tab-item {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		padding: 0 0 0.5rem;
		border-bottom: 1px solid transparent;
		transition: backgorund-color ease-in-out 0.3s;
		white-space: nowrap;
		position: relative;
		height: 100%;

		&.selected::after {
			content: ' ';
			width: 100%;
			display: block;
			height: 1px;
			background-color: ${colors.GREY_DS.G2};
			position: absolute;
			bottom: -1px;
			left: 0;
			z-index: 2;
		}
	}

	.oh-drawer-content {
		max-height: calc(90vh - 2.8125rem - 2.625rem);
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
`;

export const SingleMwebDrawerContainer = styled.div`
	.oh-mweb-tbody {
		padding: 1.5rem 1.5rem 0;

		.oh-mweb-tr {
			gap: 3rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			&.active {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}
			td {
				&:last-child {
					.last-entry-time {
						margin-top: 0.125rem;
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
					}
				}
			}
		}
	}

	.drawer-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 1.5rem;
		border-bottom: 1px solid ${colors.GREY.E2};
		color: ${colors.GREY_DS.G2};
		height: 4.8125rem;

		.poi-name {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
		.oh-name {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.close-btn {
			padding: 0.3125rem 0 0.3125rem 0.3125rem;
		}
	}

	.oh-drawer-content {
		max-height: calc(90vh - 4.8125rem);
		overflow-y: auto;
	}
`;

export const ohModalContentStyles = css({
	width: '[fit-content]!',
	minWidth: '[620px]',
	maxWidth: '[900px]',
});

export const modalHeaderStyles = css({
	borderBottom: '0!',
	paddingBlock: 'space.16!',
	paddingInline: 'space.24!',
});

export const comboOhTabRootOverrideStyles = css.raw({
	paddingBlock: '0',
	marginBottom: '0',
	overflowX: 'auto',
	scrollbarWidth: 'none',

	'&::-webkit-scrollbar': {
		display: 'none',
	},
});

export const flexibleCancellationHeaderStyles = css({
	right: '0',
	zIndex: '1',
	position: 'absolute',
	borderBottom: 'none!',
});
