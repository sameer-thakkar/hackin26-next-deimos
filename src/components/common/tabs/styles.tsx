/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const StyledTab = styled.button`
	background-color: transparent;
	border: none;
	cursor: ${p => (p.disabled ? 'default' : 'pointer')};
	@media (max-width: 768px) {
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}
`;
export const TabPanelContainer = styled.div<{ active: boolean }>`
	display: ${p => (p.active ? 'flex' : 'none')};
	flex-direction: column;
	width: 100%;
	height: 100%;
	justify-content: center;
`;
export const TabHeaderContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	overflow-x: auto;
	::-webkit-scrollbar {
		display: none;
	}
`;
export const TabsHolder = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;

	@media (max-width: 768px) {
		.spacer {
			display: block;
			min-width: 1.5rem;
			height: 1px;
			opacity: 0;
		}
	}
`;
export const TabSlider = styled.div<{ width: number; x: number }>`
	width: ${props => `${props.width}px`};
	height: 1px;
	background-color: ${colors.PURPS};
	transition: 0.2s;
	transform: ${props => `translateX(${props.x}px)`};
	@media (max-width: 768px) {
		position: relative;
		top: -1px;
	}
`;
export const TabSliderHolder = styled.div`
	display: block;
	background-color: ${colors.GREY_DS.G6};
	@media (max-width: 768px) {
		background-color: transparent;
	}
`;
