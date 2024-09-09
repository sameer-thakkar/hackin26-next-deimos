/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';

const SkeletonShineAnimation = css`
	animation: skeleton-shine 1.8s linear infinite forwards;
	background: linear-gradient(90deg, #e6e5e5 25%, #f9f7f7 50%, #e6e5e5 75%);
	background-size: 200% 100%;
	@keyframes skeleton-shine {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
`;

const Wrapper = styled.div`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	height: 4.5rem;
	z-index: 97;
	background: ${colors.WHITE};
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.75rem 1.5rem;
`;

const PricingPlaceholder = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;

	.from-text {
		width: 5.625rem;
		height: 1rem;
		border-radius: 0.25rem;
		background: ${colors.SKELETON_GREY};
		${SkeletonShineAnimation}
	}

	.final-price {
		width: 8.625rem;
		height: 1.5rem;
		border-radius: 0.25rem;
		background: ${colors.SKELETON_GREY};
		${SkeletonShineAnimation}
	}
`;

const CTAPlaceholder = styled.div`
	height: 100%;
	width: 9.875rem;
	border-radius: 0.5rem;
	background: ${colors.SKELETON_GREY};
	${SkeletonShineAnimation}
`;

const BookNowCTALoader = () => {
	return (
		<Wrapper>
			<PricingPlaceholder>
				<div className='from-text'></div>
				<div className='final-price'></div>
			</PricingPlaceholder>

			<CTAPlaceholder />
		</Wrapper>
	);
};

export default BookNowCTALoader;
