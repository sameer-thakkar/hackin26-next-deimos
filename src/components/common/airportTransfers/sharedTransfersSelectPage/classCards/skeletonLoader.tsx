import styled, { keyframes } from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';

import PlatformUtils from 'Utils/platformUtils';

export const CardSkeletonLoader = ({
	isFullWidth = true,
}: {
	isFullWidth?: boolean;
}) => {
	const isMobile = !PlatformUtils.isDesktop();
	if (isFullWidth) {
		return (
			<Container>
				<FlexBox>
					<Box $width={isMobile ? '85%' : '60%'} $margin='0' />
					<Conditional if={!isMobile}>
						<Box $width='10%' $margin='0' />
					</Conditional>
				</FlexBox>

				<Conditional if={isMobile}>
					<Box
						$width='25%'
						$height='1.4rem'
						$margin='1.6rem 0 0.4rem 0'
					/>
					<Box $width='30%' $height='2rem' $margin='0 0 0.4rem 0' />
				</Conditional>
				<Box
					$width='100%'
					$height={isMobile ? '5rem' : '6rem'}
					$margin='1.6rem 0 0 0'
					$borderRadius='0.8rem'
					className='full-width'
				/>
			</Container>
		);
	}

	return (
		<Container>
			<Box $width='80%' $height='2.4rem' $margin='0 0 2rem 0' />
			<Box $width='8.4rem' $height='1.4rem' $margin='0 0 0.4rem 0' />
			<Box $width='12rem' $height='2rem' $margin='0 0 1.6rem 0' />
			<Box
				$width='100%'
				$height='20rem'
				$margin='0'
				$borderRadius='0.8rem'
			/>
		</Container>
	);
};

const shine = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400 0;
  }
`;

export const Shimmer = styled.div`
	animation: ${shine} 2s infinite linear forwards;
	background: linear-gradient(to right, #f0f0f0 8%, #f9f7f7 38%, #f0f0f0 54%);
	background-size: 400px 100%;
	position: relative;
`;

interface BoxProps {
	$width?: string;
	$height?: string;
	$margin?: string;
	$borderRadius?: string;
}

const Box = styled(Shimmer)<BoxProps>`
	width: ${props => props.$width || '30.3rem'};
	height: ${props => props.$height || '2rem'};
	margin: ${props => props.$margin || '0'};
	border-radius: ${props => props.$borderRadius || '0.4rem'};

	@media (max-width: 768px) {
		&.full-width {
			height: 20rem;
		}
	}
`;

const Container = styled.div`
	border-radius: 1.2rem;
	border: 0.1rem solid ${COLORS.GRAY.G6};
	padding: 1.6rem;
`;

const FlexBox = styled.div`
	width: 100%;
	gap: 1.6rem;
	display: flex;
	justify-content: space-between;
`;
