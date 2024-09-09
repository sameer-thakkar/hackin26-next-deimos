/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Shimmer } from 'Components/common/airportTransfers/selectPage/styles';

import { DashedSeparator } from './style';

const Line = styled(Shimmer)<{ $width?: string }>`
	height: 1rem;
	width: ${props => props.$width || '18.9375rem'};
	border-radius: 0.25rem;
	margin-bottom: 0.75rem;
`;

const Button = styled(Shimmer)`
	width: 14rem;
	height: 2.75rem;
	border-radius: 0.5rem;
`;

const ImageSkeleton = styled(Shimmer)`
	width: 14.625rem;
	height: 100%;
	border-radius: 1rem 0 0 1rem;
`;

const Container = styled.div`
	border-radius: 1rem;
	border: 0.0625rem solid #e2e2e2;
	display: flex;
`;

const MainContent = styled.div`
	flex: 1;
	padding: 2.9375rem 0 2.9375rem 2rem;
`;

const RightContent = styled.div`
	padding: 2.9375rem 2rem 2.3125rem 1.875rem;
	display: flex;
	flex-direction: column;
	justify-content: center;
`;

const StyledDiv = styled.div`
	margin-top: 1.5rem;
`;

const FlexBox = styled.div<{
	$width?: string;
}>`
	width: ${props => props.$width || '186px'};
	gap: 0.0625rem;
	display: inline-flex;

	${Line} {
		margin-bottom: 1rem;
	}
`;

export const ProductCardSkeleton = () => {
	return (
		<Container>
			<ImageSkeleton />

			<MainContent>
				<Line $width='20rem' />
				<Line $width='14rem' />

				<StyledDiv>
					<Line $width='17rem' />
					<Line $width='17rem' />
				</StyledDiv>
			</MainContent>

			<DashedSeparator />

			<RightContent>
				<Line $width='14.7rem' />

				<FlexBox>
					<Line $width='3.6rem' />
					<Line $width='8.1rem' />
				</FlexBox>

				<Button />
			</RightContent>
		</Container>
	);
};
