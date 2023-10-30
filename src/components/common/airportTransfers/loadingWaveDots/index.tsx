import styled, { keyframes } from 'styled-components';

export const LoadingWaveDots = () => {
	return (
		<StyledLoadingDotsContainer>
			<span className='dot'></span>
			<span className='dot'></span>
			<span className='dot'></span>
		</StyledLoadingDotsContainer>
	);
};

const waveAnimation = keyframes`
		0%, 60%, 100% {
		transform: initial;
	}

	30% {
		transform: translateY(-0.75rem);
	}

`;

const StyledLoadingDotsContainer = styled.div`
	position: relative;
	width: 100%;

	.dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.4rem;
		background: white;
		animation: ${waveAnimation} 1.3s linear infinite;

		&:nth-child(2) {
			animation-delay: -1.1s;
		}

		&:nth-child(3) {
			animation-delay: -0.9s;
		}
	}
`;
