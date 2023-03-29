import styled, { keyframes } from 'styled-components';

import { ResultSectionHeading } from 'Components/common/searchResults';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const SkeletonAnimation = keyframes`
    from {
        background-position: 0%;
    }
    to {
        background-position: -200%;
    }
`;

const Container = styled.div`
	@media (max-width: 768px) {
		margin-top: 3.2rem;
	}
`;

const StyledDummyResult = styled.div`
	width: calc(100% - 3.2rem);
	margin: 2.4rem auto;
	height: 4.2rem;
	display: flex;

	&:nth-child(2) {
		margin-top: 1.6rem;
	}

	.result-image {
		margin-right: 1.2rem;
		width: 4.2rem;
	}

	.result {
		width: calc(100% - 5.4rem);
	}

	.result-image,
	.result {
		border-radius: 0.4rem;
		height: 4.2rem;
		background: linear-gradient(
			90deg,
			${colors.GREY_DS.G8},
			${colors.GREY_DS.G8},
			${colors.GREY_DS.G8},
			${colors.SKELETON_GREY},
			${colors.GREY_DS.G8},
			${colors.GREY_DS.G8},
			${colors.GREY_DS.G8}
		);
		background-size: 200% 200%;
		animation: ${SkeletonAnimation} 1.2s ease-in-out infinite;
	}

	@media (max-width: 768px) {
		width: calc(100% - 4.8rem);
	}
`;

const SkeletonSearchResults = () => {
	return (
		<Container>
			<ResultSectionHeading>
				{strings.SEARCH_RESULTS}
			</ResultSectionHeading>
			{Array(6)
				.fill(0)
				.map((_, index) => {
					return (
						<StyledDummyResult key={index}>
							<div className='result-image' />
							<div className='result' />
						</StyledDummyResult>
					);
				})}
		</Container>
	);
};

export default SkeletonSearchResults;
