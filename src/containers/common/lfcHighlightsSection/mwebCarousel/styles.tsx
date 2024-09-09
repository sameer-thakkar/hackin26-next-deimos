/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const StyledMwebCarousel = styled.div`
	height: 23.125rem;
	padding: 0.625rem 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	overflow: scroll;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;
	&::-webkit-scrollbar {
		display: none;
	}
	.dummy {
		display: block;
		min-width: 12.5rem;
		height: 18.75rem;
	}
	.carousel-card {
		scroll-snap-align: start;
		scroll-margin-left: 0.75rem;
		@media (max-width: 768px) {
			scroll-margin-left: 1.5rem;
		}
		&:last-child {
			position: relative;
			margin-inline-end: 1.5rem;
			&::after {
				position: absolute;
				content: '';
				width: 15rem;
				right: -15rem;
				height: 100%;
			}
		}
		&:first-child {
			margin-inline-start: 1.5rem;
			&::after {
				width: 0;
				right: 0;
			}
		}
	}
`;
