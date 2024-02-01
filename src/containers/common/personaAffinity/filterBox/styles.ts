import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { Container as HeaderContainer } from 'Containers/common/personaAffinity/header/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const SwiperContainer = styled.div`
	display: flex;
	flex-direction: row;
	width: 120rem;
	gap: 1rem;

	margin-bottom: 2.8rem;

	.slider {
		width: 103.8rem;

		.slick-list {
			.slick-track {
				.slick-slide {
					margin: 0 0.5rem;

					&:first-child {
						margin-left: 0;
					}

					&:last-child {
						margin-right: 0;
					}
				}
			}
		}

		.slick-arrow {
			width: 2.8rem;
			height: 2.8rem;
			background-color: white;
			border-radius: 2rem;

			display: flex;

			&.slick-disabled {
				visibility: hidden;
				opacity: 0;
			}

			&::before {
				content: none;
			}

			&:hover {
				background-color: white;
			}

			&.slick-prev {
				left: -1rem;
			}

			&.next-prev {
				right: -1rem;
			}
		}
	}

	@media (max-width: 768px) {
		width: 100%;
		overflow-x: auto;
		overflow-y: hidden;
		margin-bottom: 2.4rem;

		padding: 0 2.4rem;

		&::-webkit-scrollbar {
			display: none;
		}
	}
`;

export const DummyGrid = styled.div`
	width: 100%;
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	grid-template-rows: repeat(2, 1fr);
	gap: 3.2rem 2.4rem;

	@media (max-width: 768px) {
		display: flex;
		flex-direction: column;
		gap: 3.2rem;
		padding: 0 2.4rem;
		align-items: center;
		overflow-x: hidden;

		.dummy-card-pa {
			width: 100%;
			margin-right: 0;
		}
	}
`;

export const Heading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
	margin-bottom: 1.6rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		margin: 0 2.4rem 1.6rem;
	}
`;

export const Container = styled(HeaderContainer)`
	.mobile-list-wrapper {
		margin-top: 1.2em;

		.mobile-grid-wrapper {
			flex-direction: column;
			padding: 0 1.6em;
			align-items: center;
			overflow-x: hidden;
		}
	}
`;
