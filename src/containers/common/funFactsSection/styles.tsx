/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Image from 'Components/common/image';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledFunFactsContainer = styled.div`
	width: 100%;
	padding-block-start: 1.5rem;
	padding-block-end: 0.875rem;
	position: relative;
	@media (min-width: 768px) {
		padding: 2.25rem 0 3.75rem;
	}
	.section-container {
		width: 100%;
		@media (min-width: 768px) {
			max-width: 75rem;
			min-width: 62.5rem;
			margin: 0 auto;
		}
		.section-header {
			display: flex;
			flex-direction: column;
			gap: 0.5rem;
			padding-inline: 1.5rem;
			@media (min-width: 768px) {
				position: relative;
				z-index: 1;
				padding-inline: initial;
				flex-direction: row;
				justify-content: space-between;
				align-items: center;
			}
			.header-container {
				display: flex;
				flex-direction: column;
				gap: 0.5rem;
				.title {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
					color: ${colors.GREY_DS.G2};
					@media (min-width: 768px) {
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
					}
				}
				.subtitle {
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
					@media (min-width: 768px) {
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
					}
				}
				@media (min-width: 768px) {
					flex-direction: column;
					gap: 8px;
				}
			}
		}
	}

	.list {
		margin-top: 1rem;
		list-style: none;
		@media (min-width: 768px) {
			margin-top: 1.25rem;
		}
	}
	.list-item {
		margin-bottom: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		svg {
			flex: 0 0 0.75rem;
		}
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		}
	}
	.carousel-container {
		width: 100%;
		@media (min-width: 768px) {
			width: calc(100% + 24px);
			transform: translateX(-12px);
		}
	}
	.card-pin {
		margin-bottom: 12px;
		@media (min-width: 768px) {
			margin-bottom: 16px;
		}
	}
`;

export const StyledBgImg = styled.div<{ src: string }>`
	position: absolute;
	left: 0;
	bottom: 0;
	right: 0;
	width: 100%;
	height: 290px;
	object-fit: cover;
	z-index: 0;
	background-image: url(${props => props.src});
	background-position: center;
	background-size: cover;
	background-repeat: no-repeat;
	@media (max-width: 768px) {
		left: -30px;
		width: calc(100% + 30px);
		background-position: left;
		background-size: cover;
		background-repeat: no-repeat;
	}
`;

export const StyledCardGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(3, minmax(24rem, 1fr));
	gap: 1.5rem;
`;

export const StyledMwebCarousel = styled.div`
	display: flex;
	overflow-x: auto;
	gap: 16px;
	padding-block-end: 0.625rem;
	.fact-card:first-child {
		margin-inline-start: 24px;
	}
	.fact-card:last-child {
		margin-inline-end: 24px;
	}
	&::-webkit-scrollbar {
		display: none;
	}
`;

export const StyledFunfactCard = styled.div`
	min-width: 270px;
	height: 286px;
	padding: 50px 16px 16px 16px;
	border-radius: 12px;
	opacity: 0px;
	background-color: ${colors.WHITE};
	box-shadow: 0px -2px 12px 0px #5454541a;
	position: relative;
	margin-block-start: 20px;

	@media (min-width: 768px) {
		width: 384px;
		padding: 40px 16px 16px 16px;
		height: 196px;
		margin-inline: 12px;
		margin-block-start: 44px;
		margin-block-end: 12px;
	}
	.card-pin {
		position: absolute;
		top: -21px;
		left: 16px;
		@media (max-width: 768px) {
			top: -6px;
			width: 48px;
			height: 48px;
		}
	}
	.content-container {
		position: relative;
		height: 220px;
		@media (min-width: 768px) {
			height: 140px;
		}
		overflow: hidden;
		p {
			white-space: normal;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
			color: ${colors.GREY_DS.G2};
		}
		.see-more-container {
			position: absolute;
			left: 0;
			right: 0;
			bottom: 0;
			padding: 0.5rem 0 0rem;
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
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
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
`;
