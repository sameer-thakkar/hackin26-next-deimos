import styled from 'styled-components';

import { Shimmer } from 'Components/common/airportTransfers/selectPage/styles';

import { DashedSeparator } from './style';

const Line = styled(Shimmer)<{ $width?: string }>`
	height: 1.6rem;
	width: ${props => props.$width || '30.3rem'};
	border-radius: 0.4rem;
	margin-bottom: 1.2rem;
`;

const Button = styled(Shimmer)`
	width: 22.4rem;
	height: 4.4rem;
	border-radius: 0.8rem;
`;

const ImageSkeleton = styled(Shimmer)`
	width: 23.4rem;
	height: 100%;
	border-radius: 1.6rem 0 0 1.6rem;
`;

const Container = styled.div`
	border-radius: 1.6rem;
	border: 0.1rem solid #e2e2e2;
	display: flex;
`;

const MainContent = styled.div`
	flex: 1;
	padding: 4.7rem 0 4.7rem 3.2rem;
`;

const RightContent = styled.div`
	padding: 4.7rem 3.2rem 3.7rem 3rem;
	display: flex;
	flex-direction: column;
	justify-content: center;
`;

const StyledDiv = styled.div`
	margin-top: 2.4rem;
`;

const FlexBox = styled.div<{
	$width?: string;
}>`
	width: ${props => props.$width || '186px'};
	gap: 0.1rem;
	display: inline-flex;

	${Line} {
		margin-bottom: 1.6rem;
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
