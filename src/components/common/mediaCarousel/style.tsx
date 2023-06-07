import styled, { keyframes } from 'styled-components';

import colors from 'Static/typography/colors';

export const StyledArrowButton = styled.button`
	@media (max-width: 768px) {
		display: none;
	}
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	width: 2.4rem;
	height: 2.4rem;
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;
	right: 1.2rem;

	background: ${colors.WHITE};
	box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.15);

	svg {
		width: 1rem;
		height: 1rem;
		stroke: ${colors.GREY_DS.G2};
		transition: all 0.2s ease-in-out 0s;
	}

	&.disabled {
		display: none;
	}

	&.prev-button {
		right: initial;
		left: 1.2rem;
		svg {
			transform: translateX(-50%);
			transform: rotate(180deg);
		}
	}

	&:hover {
		&:not(.flat-arrows) {
			box-shadow: 0 3px 10px 0 rgba(0, 0, 0, 0.2);
		}
	}
`;

const fadeIn = keyframes`
0%{
opacity: 0;
}
100%{
opacity: 1;
}`;

export const StyledContainer = styled.div`
	height: 100%;
	${StyledArrowButton} {
		visibility: hidden;
		opacity: 0;
	}
	&:hover {
		${StyledArrowButton} {
			visibility: visible;
			animation-fill-mode: forwards;
			animation-duration: 0.3s;
			animation-name: ${fadeIn};
		}
	}
	.slider-container {
		height: 100%;
	}
	.slider-frame {
		height: 100% !important;
	}
	.slider-list {
		height: 100%;
		img {
			height: 100% !important;
			object-fit: cover;
		}
	}
`;
