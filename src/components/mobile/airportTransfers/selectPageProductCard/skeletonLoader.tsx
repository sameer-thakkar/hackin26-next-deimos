/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { Shimmer } from 'Components/common/airportTransfers/selectPage/styles';
import SkeletonLoader from 'Components/common/skeletonLoader';

const FlexColumn = styled.div`
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	gap: 1rem;
	display: inline-flex;
`;

const FlexRow = styled.div`
	justify-content: flex-start;
	align-items: center;
	gap: 0.625rem;
	display: inline-flex;
`;

const Container = styled(FlexColumn)`
	width: 100%;
	height: 100%;
	background: white;
	border-radius: 1rem;
	border: 0.0313rem ${COLORS.GRAY.G6} solid;
	z-index: 0;
`;

const ImageDiv = styled.div`
	position: relative;

	aspect-ratio: 1.84;
	width: 100%;
`;

const ImageElement = styled(Shimmer)`
	aspect-ratio: 1.84;
	width: 100%;
	position: absolute;
	border-top-left-radius: 1rem;
	border-top-right-radius: 1rem;
`;

const ContentDiv = styled(FlexColumn)`
	align-self: stretch;
	padding: 0 1rem;
`;

const TextBlock = styled(FlexColumn)`
	gap: 0.5rem;
	margin-bottom: 1.875rem;
`;

const Line = styled(Shimmer)<{
	width?: string;
}>`
	width: ${props => props.width || '5.0625rem'};
	height: 0.875rem;
	border-radius: 0.25rem;
`;

const Footer = styled(FlexColumn)`
	justify-content: end;
	height: 5.75rem;
	display: flex;
`;

const Separator = styled.div`
	align-self: stretch;
	height: 2rem;
	padding-top: 1rem;
	border-top: 0.0313rem ${COLORS.GRAY.G6} solid;
`;

export const ProductCardSkeletonLoaderMobile = () => {
	return (
		<Container>
			<SkeletonLoader height='442px' width='100%' borderRadius='1rem' />
		</Container>
	);
};
