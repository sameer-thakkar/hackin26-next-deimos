/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { Container as HeaderContainer } from 'Containers/common/personaAffinity/header/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const SwiperContainer = styled.div<{ $stickyTop?: string }>`
	display: flex;
	flex-direction: row;
	width: 75rem;
	gap: 0.625rem;

	margin-bottom: 1.75rem;

	.slider {
		width: 64.875rem;

		.slick-list {
			.slick-track {
				.slick-slide {
					margin: 0 0.3125rem;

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
			width: 1.75rem;
			height: 1.75rem;
			background-color: white;
			border-radius: 1.25rem;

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
				left: -0.625rem;
			}

			&.next-prev {
				right: -0.625rem;
			}
		}
	}

	@media (max-width: 768px) {
		width: 100%;
		overflow-x: auto;
		overflow-y: hidden;
		margin-bottom: 1.5rem;
		display: flex;
		flex-wrap: nowrap;

		padding: 0 1.5rem;

		& > * {
			flex-shrink: 0;
		}

		&::-webkit-scrollbar {
			display: none;
		}
		${({ $stickyTop }) =>
			$stickyTop &&
			`
			position: sticky;
			top: ${$stickyTop};
			background: white;
			padding-block: 0.75rem; 
		`}
	}
`;

export const DummyGrid = styled.div`
	width: 100%;
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	grid-template-rows: repeat(2, 1fr);
	gap: 2rem 1.5rem;

	@media (max-width: 768px) {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		padding: 0 1.5rem;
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
	margin-bottom: 1rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		margin: 0 1.5rem 1rem;
	}
`;

export const Container = styled(HeaderContainer)`
	.mobile-list-wrapper {
		margin-top: 0.75rem;

		.mobile-grid-wrapper {
			flex-direction: column;
			padding: 0 1rem;
			align-items: center;
			overflow-x: hidden;
		}
	}
`;
