/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledTipsCard = styled.div`
	width: 24rem;
	height: 228px;
	box-shadow: 0px 2px 8px 0px #0000001a, 0px 0px 1px 0px #0000001a;
	overflow: hidden;
	border-radius: 16px;
	position: relative;
	background-color: ${colors.PURPS_DARK};
	@media (max-width: 768px) {
		width: 16.875rem;
		min-width: 16.875rem;
		height: 286px;
	}
	.card-body {
		height: 222px;
		@media (max-width: 768px) {
			height: 280px;
		}
		width: calc(100% + 6px);
		margin-left: -3px;
		margin-top: 6px;
		border-radius: 16px;
		overflow: hidden;
		padding: 40px 24px 20px 24px;
		background: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		.content-container {
			height: 168px;
			@media (max-width: 768px) {
				height: 232px;
			}
			overflow: hidden;
			position: relative;
			.content {
				white-space: normal;
			}
			.see-more-container {
				position: absolute;
				left: 0;
				right: 0;
				bottom: 0;
				padding: 0.5rem 0 0.75rem;
				width: 100%;
				background-color: #fff;
				@media (min-width: 768px) {
					padding: 0.5rem 0 0;
				}
				.content-fade {
					position: absolute;
					top: -4.875rem;
					left: 0;
					height: 5rem;
					width: 100%;
					background: linear-gradient(
						to bottom,
						rgba(255, 255, 255, 0),
						#fff
					);
				}
				.see-more-btn {
					${getFontDetailsByLabel(
						TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
					)};
					color: ${colors.GREY_DS.G2};
					display: flex;
					cursor: pointer;
					align-items: center;
					svg.plus-icon {
						margin: 0.125rem 0 0 0.25rem;
						transition: transform 300ms ease-out;
					}
					&:hover {
						text-decoration: underline;
						color: ${colors.PURPS};
						svg.plus-icon {
							transform: rotate(180deg);
							path {
								stroke: ${colors.PURPS};
							}
						}
					}
				}
			}
		}
	}
	.notch-container {
		position: absolute;
		left: 20px;
		top: 6px;
		@media (max-width: 768px) {
			left: 16px;
		}
	}
	.rank {
		z-index: 1;
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		width: 100%;
		height: 26px;
		text-align: center;
		padding-bottom: 6px;
		color: ${colors.WHITE};
		display: flex;
		gap: 4px;
		align-items: center;
		justify-content: center;

		font-family: ${fonts.HALYARD.DISPLAY};
		font-size: 20px;
		font-weight: 500;
		letter-spacing: 1.777px;

		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)}
		}
	}
	&::before {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: -1;
		border-radius: inherit;
		background: linear-gradient(94.48deg, #a348ff 10.3%, #4d0099 65.92%);
	}
`;
