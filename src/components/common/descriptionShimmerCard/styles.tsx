import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledWhyVisitCard = styled.div`
	width: 38.4rem;
	height: 43.6rem;
	margin-inline: 1.2rem;
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G7};
	border-radius: 12px;
	background-color: ${colors.WHITE};
	padding: 2.4rem 2.4rem 1.2rem;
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
		height: 35rem;
	}
	@media (max-width: 768px) {
		padding: 2rem 1.6rem 1.6rem;
		min-width: 27rem;
		height: 25rem; //initial height
		display: flex;
		justify-content: center;
		align-items: flex-start;

		overflow: hidden;
		transition: height 0.5s, border 0.5s, box-shadow 0.5s;

		margin-inline: 0.8rem;

		.card-container {
			display: flex;
			flex-direction: column;
			transition: margin-top 0.5s;
			position: relative;
			overflow: hidden;
			height: 28rem;
		}
		.stars-container {
			position: absolute;
			top: 2rem;
			left: 1.6rem;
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
			height: 35rem;
			border: 1px solid ${colors.TRANSPARENT};
			box-shadow: 0px -2px 12px 0px #5454541a;

			.card-container {
				margin-top: 4.2rem;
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
			margin-bottom: 1.2rem;
		}
	}

	h6.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 1.2rem;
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
				font-size: 1.7rem !important;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
			}
		}
		.see-more-container {
			position: absolute;
			left: 0;
			right: 0;
			bottom: 0;
			padding: 0.8rem 0 1.2rem;
			width: 100%;
			background-color: #fff;
			@media (min-width: 768px) {
				padding: 0.8rem 0 0;
			}
			.content-fade {
				position: absolute;
				top: -7.8rem;
				left: 0;
				height: 8rem;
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
					margin: 0.2rem 0 0 0.4rem;
				}
				.chevron-container {
					margin: 0.2rem 0 0 0.4rem;
					width: 1.4rem;
					position: relative;
					height: 1.6rem;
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
	width: 3rem;
	height: 3rem;
	position: relative;

	.star {
		position: absolute;
		width: 2.5rem;
		height: 2.5rem;
	}

	.star:nth-child(1) {
		top: 0;
		right: 0;
		transform: translate(0.8rem, -0.8rem) scale(0.35);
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
			transform: translate(0.8rem, -0.8rem) scale(0.35);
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
			transform: translate(-0.8rem, 0.8rem) scale(0.35);
		}
	}
`;
