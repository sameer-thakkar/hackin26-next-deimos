/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from 'Components/common/image';

import emptySearchBackgroundIllustration from 'Static/svg/desktop/airportTransfers/emptySearchBackground.svg';

export const EmptySearchState = () => {
	return (
		<EmptyStateContainer>
			<Image
				src={emptySearchBackgroundIllustration}
				alt='background illustration'
				layout='fill'
			/>
		</EmptyStateContainer>
	);
};

const EmptyStateContainer = styled.div`
	display: flex;
	margin-top: auto;
	flex-direction: column;
	align-items: center;

	width: 100%;
	height: 30.375rem;

	img {
		width: 100%;
		height: auto;
		position: absolute;
		bottom: 0;
	}

	@media (min-width: 1440px) {
		img {
			object-fit: cover;
		}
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
