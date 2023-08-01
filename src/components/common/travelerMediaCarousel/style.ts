import styled from 'styled-components';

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
	--padding: 0.6rem;
	position: fixed;
	top: 2.4rem;
	right: 2.4rem;
	height: 4.2rem;
	width: 4.2rem;
	padding: var(--padding);
	margin-top: 1.6rem;

	svg {
		position: absolute;
		right: var(--padding);
		top: var(--padding);
	}

	&::after {
		content: '';
		height: 2.8rem;
		width: 2.8rem;
		position: absolute;
		right: 0;
		top: 0;
		background: rgba(0, 0, 0, 0.4);
		border-radius: 0.4rem;
		z-index: -1;
	}
`;
