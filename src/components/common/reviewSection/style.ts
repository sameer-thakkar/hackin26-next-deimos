import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TYPE_LABELS from 'Static/typography/labels';

export const Container = styled.div`
	margin: auto auto 0;
	padding: 7.2rem 0 4.2rem;
	max-width: 120rem;
	width: 100%;

	.arrow-button-wrapper {
		top: 18rem;
	}

	@media (max-width: 768px) {
		padding: 0 0 3.2rem;
	}
`;

export const HeadingWrapper = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 3.2rem;

	@media (max-width: 768px) {
		margin-bottom: 2.4rem;
	}
`;

export const Heading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

	@media (max-width: 768px) {
		padding: 0 2.4rem;
		display: flex;
		flex-direction: row;
		align-items: center;
		width: 100%;
		justify-content: space-between;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const GradientWrapper = styled.div<{ isCollectionPage?: boolean }>`
	background: linear-gradient(
		180deg,
		rgba(248, 246, 255, 0) 0%,
		#f8f6ff 100%
	);

	@media (max-width: 768px) {
		${({ isCollectionPage }) => isCollectionPage && 'margin-bottom: 6rem'};
	}
`;

export const LottieContainer = styled.div`
	display: inline-block;
	max-width: 3.2rem;
	margin-left: 1rem;
	transform: translateY(0.8rem);

	@media (max-width: 768px) {
		transform: none;
	}
`;

export const MobileCarousel = styled.div`
	display: flex;
	flex-direction: row;
	overflow-x: auto;
	padding: 0 1.2rem;

	&::-webkit-scrollbar {
		display: none;
	}
`;
