/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const CarouselSection = styled.div`
	@media (max-width: 768px) {
		padding: 0 0 2.25rem;
	}
`;

export const CarouselContainer = styled.div`
	width: 45.313rem;
	margin: 0rem auto 3rem;
	display: flex;
	flex-direction: column;
	gap: 1.5rem;

	@media (max-width: 768px) {
		width: 100%;
		max-width: unset;
		margin: unset;
		gap: 0.75rem;
	}
`;

export const HeadingContainer = styled.div`
	width: 44.563rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	button {
		height: 1.697rem;
		width: 1.697rem;
	}
	svg {
		height: 0.75rem;
		width: 0.75rem;
	}

	@media (max-width: 768px) {
		width: calc(100% - (5.46vw * 2));
		max-width: 1200px;
	}
`;

export const SwiperContainer = styled.h2`
	@media (max-width: 768px) {
		margin: 0 -1rem;
	}
`;
