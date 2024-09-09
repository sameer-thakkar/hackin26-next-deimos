/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const MapContainer = styled.div`
	margin-top: 1.5rem;
	height: 25.25rem;
	width: 100%;
	border-radius: 12px;
	overflow: hidden;
	box-sizing: border-box;
	position: relative;
	z-index: 1;
	animation: fadeIn 0.3s ease-in;
	@keyframes fadeIn {
		from {
			opacity: 0.3;
		}
		to {
			opacity: 1;
		}
	}
	@media (max-width: 768px) {
		height: 13.375rem;
		margin-top: 0;
	}
`;
