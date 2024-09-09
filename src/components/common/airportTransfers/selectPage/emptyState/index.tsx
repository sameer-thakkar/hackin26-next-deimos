/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from 'Components/common/image';

import emptySearchBackgroundIllustration from 'Static/svg/desktop/airportTransfers/emptySearchBackground.svg';

export const EmptySearchState = () => {
	return (
		<EmptyStateContainer>
			<Image
				src={emptySearchBackgroundIllustration}
				layout='fill'
				alt='background illustration'
			/>
		</EmptyStateContainer>
	);
};

const EmptyStateContainer = styled.div`
	display: flex;
	margin: auto;
	flex-direction: column;
	align-items: center;

	height: 100%;
	width: 100%;

	img {
		height: 100%;
		width: 100%;
		object-fit: cover;
		object-position: left center;
		position: absolute;
	}

	@media (max-width: 768px) {
		svg {
			display: none;
		}
	}

	position: absolute;
	top: 0;
	bottom: 0;
	z-index: 0;
`;
