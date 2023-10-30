import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { Shimmer } from 'Components/common/airportTransfers/selectPage/styles';

const FlexColumn = styled.div`
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	gap: 1.6rem;
	display: inline-flex;
`;

const FlexRow = styled.div`
	justify-content: flex-start;
	align-items: center;
	gap: 1rem;
	display: inline-flex;
`;

const Container = styled(FlexColumn)`
	width: 100%;
	height: 100%;
	padding-bottom: 1.6rem;
	background: white;
	border-radius: 1.6rem;
	border: 0.05rem ${COLORS.GRAY.G6} solid;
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
	border-top-left-radius: 1.6rem;
	border-top-right-radius: 1.6rem;
`;

const ContentDiv = styled(FlexColumn)`
	align-self: stretch;
	padding: 0 1.6rem;
`;

const TextBlock = styled(FlexColumn)`
	gap: 0.8rem;
	margin-bottom: 3rem;
`;

const Line = styled(Shimmer)<{
	width?: string;
}>`
	width: ${props => props.width || '8.1rem'};
	height: 1.4rem;
	border-radius: 0.4rem;
`;

const Footer = styled(FlexColumn)`
	align-self: stretch;
	height: 9.2rem;
`;

const Button = styled(Shimmer)`
	align-self: stretch;
	height: 4.4rem;
	border-radius: 0.8rem;
`;

const Separator = styled.div`
	align-self: stretch;
	height: 3.2rem;
	padding-top: 1.6rem;
	border-top: 0.05rem ${COLORS.GRAY.G6} solid;
`;

export const ProductCardSkeletonLoaderMobile = () => {
	return (
		<Container>
			<ImageDiv>
				<ImageElement />
			</ImageDiv>
			<ContentDiv>
				<TextBlock>
					<Line width='8.1rem' />
					<Line width='30.3rem' />
					<Line width='25.8rem' />
				</TextBlock>

				<Line width='15.6rem' />
				<Line width='8.1rem' />
				<Line width='29.5rem' />

				<Footer>
					<Separator>
						<FlexRow>
							<Line width='3.6rem' />
							<Line width='8.1rem' />
						</FlexRow>
					</Separator>
					<Button />
				</Footer>
			</ContentDiv>
		</Container>
	);
};
