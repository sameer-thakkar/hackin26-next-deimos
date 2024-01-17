import React from 'react';
import styled from 'styled-components';

import Image from 'Components/common/image';

type Props = {
	source: string;
	isMobile?: boolean;
};

const Container = styled.div`
	max-width: 120em;
	min-width: 112em;
	margin: 0 auto;
	border-radius: 0.4rem;
	overflow: hidden;

	img {
		max-width: 120em;
	}

	@media (max-width: 768px) {
		margin: 0 2.4rem 2.4rem;
		min-width: auto;
		max-width: auto;

		img {
			max-width: 100%;
		}
	}
`;

export const CelebrationsBanner = ({ source, isMobile }: Props) => {
	return (
		<Container>
			<Image
				src={source}
				alt='celebrations banner'
				width={isMobile ? 390 : 1200}
				height={isMobile ? 143 : 199}
				cropFaces={false}
			/>
		</Container>
	);
};
