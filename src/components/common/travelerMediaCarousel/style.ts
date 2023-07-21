import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';

export const StoryCarouselContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	min-width: 100vw;

	@media (max-width: 768px) {
		justify-content: start;
	}
`;

export const MasterCarousel = styled.div<{
	reviewIndex: number;
	moveBy: number;
}>`
	display: flex;
	flex-direction: row;
	gap: 2.8rem;
	overflow-x: visible;
	overflow-y: hidden;
	align-items: center;
	width: 100%;

	transition: all 0.3s;

	transform: translateX(
		calc(
			50% - 21.6rem - 4.4rem -
				${({ reviewIndex }) => (((432 - 14) / 2) * reviewIndex) / 10}rem
		)
	);

	&::-webkit-scrollbar {
		display: none;
	}

	@media (max-width: 768px) {
		gap: 0;
		overflow-y: visible;
		transform: translateX(
			calc(
				${({ moveBy }) => moveBy * 100}vw -
					${({ reviewIndex }) => reviewIndex * 100}vw
			)
		);
	}
`;

export const MobileCloseButton = styled.button`
	background: rgba(255, 255, 255, 0.3);
	border-radius: 0.4rem;
	position: fixed;
	top: 2.4rem;
	right: 2.4rem;
	padding: 0.6rem;
	margin-top: 1.6rem;
`;
