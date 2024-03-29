import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LangHeights = css`
	&.lang-it,
	&.lang-pt,
	&.lang-es {
		height: 7.2rem;
	}

	&.lang-nl {
		height: 9.2rem;
	}
`;

const CountryFlagsScroll = (countryFlagsLength: number) => keyframes`
	0% {
		transform: translateY(0);
	}

	100% {
		transform: translateY(
			calc(-2rem * ${countryFlagsLength} - 0.6rem * ${countryFlagsLength})
		);
	}	
`;

export const TopBorder = styled.hr`
	width: calc(100% + 4.8rem);
	border-top: 0.1rem solid ${colors.GREY.E2};
	margin-left: -2.4rem;
`;

export const WrapperContainer = styled.div<{ $hasSlideAnimation?: boolean }>`
	background: linear-gradient(
		269.83deg,
		rgba(255, 230, 248, 0.4) 14.94%,
		rgba(243, 230, 255, 0.4) 92.53%
	);
	display: flex;
	gap: 1.2rem;
	width: calc(100% + 4.8rem);
	margin-left: -2.4rem;
	position: relative;
	padding: 0 2.4rem;

	.guest-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		padding: 0.6rem 0;
		margin: auto 0;
		z-index: 1;

		strong {
			font-weight: 500;
			color: ${colors.GREY['22']};
		}
	}

	.hearts-lottie {
		position: absolute;
		width: 14rem;
		height: 16rem;
		transform: rotate(16.11deg);
		right: -2.3rem;
		margin-top: -4.6rem;
		opacity: 10%;
	}

	@media only screen and (min-width: 768px) {
		border-top: none;
		margin-left: 0;
		width: 98%;
		border-radius: 0.8rem;
		align-items: center;

		.guest-text {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}

		.hearts-lottie {
			margin-top: 1.2rem;
			right: -1.8rem;
		}
	}

	${({ $hasSlideAnimation }) =>
		$hasSlideAnimation &&
		css`
			height: 0;
			opacity: 0;
			transition: all 0.5s;

			.hearts-lottie {
				opacity: 0;
			}

			&.loaded {
				height: 5.8rem;
				opacity: 100%;

				.hearts-lottie {
					opacity: 10%;
				}

				${LangHeights}
			}
		`}
`;

export const CountryFlagsContainer = styled.div`
	display: flex;
	height: 5.8rem;
	flex-direction: column;
	overflow-y: hidden;
	min-width: 3.25rem;

	${LangHeights}
`;

export const CountryFlagList = styled.ul<{ $countryFlagsLength: number }>`
	animation: ${({ $countryFlagsLength }) =>
			CountryFlagsScroll($countryFlagsLength)}
		15s linear infinite;
`;

export const CountryFlagItem = styled.li`
	margin-bottom: 0.6rem;
	width: 3.25rem;
	align-items: center;

	.country-flag {
		width: 3rem;
		height: 2rem;
		margin: 0 auto;
		border-radius: 0.125rem;
		box-shadow: 0px 0.125px 2.5px 0px #1018280f,
			0px 1.25px 3.75px 0px #1018281a;
	}
`;
