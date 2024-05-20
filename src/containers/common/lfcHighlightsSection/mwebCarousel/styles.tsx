import styled from 'styled-components';

export const StyledMwebCarousel = styled.div`
	height: 37rem;
	padding: 1rem 0;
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
		min-width: 20rem;
		height: 30rem;
	}
	.carousel-card {
		scroll-snap-align: start;
		scroll-margin-left: 1.2rem;
		@media (max-width: 768px) {
			scroll-margin-left: 2.4rem;
		}
		&:last-child {
			position: relative;
			margin-inline-end: 2.4rem;
			&::after {
				position: absolute;
				content: '';
				width: 24rem;
				right: -24rem;
				height: 100%;
			}
		}
		&:first-child {
			margin-inline-start: 2.4rem;
			&::after {
				width: 0;
				right: 0;
			}
		}
	}
`;
