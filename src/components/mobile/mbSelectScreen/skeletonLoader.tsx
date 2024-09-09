/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const DummyImage = styled.div`
	width: 100%;
	height: 100%;
	z-index: 1;
	animation: skeleton-shine 1.8s linear infinite forwards;

	background: linear-gradient(90deg, #c6c3c3 25%, #f9f7f7 50%, #c6c3c3 75%);
	background-size: 200% 100%;
	position: absolute;
	top: 0;
	left: 0;

	@keyframes skeleton-shine {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
`;
