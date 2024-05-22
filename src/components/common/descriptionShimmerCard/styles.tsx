import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledWhyVisitCard = styled.div`
	width: 24rem;
	height: 27.25rem;
	margin-inline: 0.75rem;
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G7};
	border-radius: 12px;
	background-color: ${colors.WHITE};
	padding: 1.5rem 1.5rem 0.75rem;
	position: relative;
	overflow: hidden;
	&::before {
		content: '';
		position: absolute;
		width: 100%;
		height: 8px;
		top: 0px;
		left: 0px;
		background: linear-gradient(
			88.89deg,
			${colors.BRAND_COLORS.PURPS} 11.57%,
			#a64dff 65.26%
		);
	}
	.card-container {
		display: flex;
		flex-direction: column;
		position: relative;
		overflow: hidden;
		height: 21.875rem;
	}
	@media (max-width: 768px) {
		padding: 1.25rem 1rem 1rem;
		min-width: 16.875rem;
		height: 15.625rem; //initial height
		display: flex;
		justify-content: center;
		align-items: flex-start;

		overflow: hidden;
		transition: height 0.5s, border 0.5s, box-shadow 0.5s;

		margin-inline: 0.5rem;

		.card-container {
			display: flex;
			flex-direction: column;
			transition: margin-top 0.5s;
			position: relative;
			overflow: hidden;
			height: 17.5rem;
		}
		.stars-container {
			position: absolute;
			top: 1.25rem;
			left: 1rem;
		}
		.content-container {
			z-index: 2;
			background-color: ${colors.WHITE};
		}
		&::before {
			opacity: 0;
			transition: opacity 0.5s;
		}
		&.on-screen {
			height: 21.875rem;
			border: 1px solid ${colors.TRANSPARENT};
			box-shadow: 0px -2px 12px 0px #5454541a;

			.card-container {
				margin-top: 2.625rem;
			}
			::before {
				opacity: 1;
			}
		}
	}
	@media (min-width: 768px) {
		&:hover {
			.star:nth-child(1) {
				animation: grow-shrink 1.8s infinite;
			}
			.star:nth-child(2) {
				animation: shrink-grow 1.8s infinite;
			}
		}
	}
	@media (max-width: 768px) {
		&.on-screen {
			.star:nth-child(1) {
				animation: grow-shrink 1.8s infinite;
			}
			.star:nth-child(2) {
				animation: shrink-grow 1.8s infinite;
			}
		}
	}
	.stars-container {
		display: flex;
		justify-content: start;
	}
	@media (min-width: 768px) {
		.stars-container {
			margin-bottom: 0.75rem;
		}
	}

	h6.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.75rem;
		color: ${colors.GREY['22']};
	}
	@media (min-width: 768px) {
		h6.heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}
	}

	.description-container {
		p.description * {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			background-color: ${colors.WHITE} !important;

			@media (min-width: 768px) {
				font-size: 1.0625rem !important;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
			}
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
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
				color: ${colors.PURPS};
				display: flex;
				cursor: pointer;
				align-items: center;
				svg.plus-icon {
					margin: 0.125rem 0 0 0.25rem;
				}
				.chevron-container {
					margin: 0.125rem 0 0 0.25rem;
					width: 0.875rem;
					position: relative;
					height: 1rem;
					overflow: hidden;
					svg {
						position: absolute;
						top: 53%;
						left: 50%;
						transform: translate(-50%, -50%);
						transition: transform 250ms ease-in;
					}
					svg.left {
						transform: translate(-150%, -50%);
					}
					svg.right {
						transform: translate(-50%, -50%);
					}
				}
				&:hover {
					.chevron-container {
						svg.left {
							transform: translate(-50%, -50%);
						}
						svg.right {
							transform: translate(150%, -50%);
						}
					}
				}
			}
		}
	}
`;

export const StyledStarsContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 1.875rem;
	height: 1.875rem;
	position: relative;

	.star {
		position: absolute;
		width: 1.5625rem;
		height: 1.5625rem;
	}

	.star:nth-child(1) {
		top: 0;
		right: 0;
		transform: translate(0.5rem, -0.5rem) scale(0.35);
		/* animation: grow-shrink 2s infinite; */
	}

	.star:nth-child(2) {
		bottom: 0;
		left: 0;
		/* animation: shrink-grow 2s infinite; */
	}

	@keyframes grow-shrink {
		0%,
		100% {
			transform: translate(0.5rem, -0.5rem) scale(0.35);
		}
		50% {
			transform: translate(0, 0) scale(1);
		}
	}

	@keyframes shrink-grow {
		0%,
		100% {
			transform: translate(0, 0) scale(1);
		}
		50% {
			transform: translate(-0.5rem, 0.5rem) scale(0.35);
		}
	}
`;
