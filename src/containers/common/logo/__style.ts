import styled from 'styled-components';

export const LogoWrapper = styled.div`
	display: flex;
	column-gap: 1rem;
	align-items: center;

	picture {
		display: flex;
		width: max-content;
	}
	img {
		width: 15.3rem;
		&.whitewash {
			filter: brightness(0) invert(1);
		}
	}

	.whitelabel-logo:not(.with-powered-by) {
		width: 15.3rem;
	}

	.whitelabel-logo.with-powered-by {
		height: 3.2rem;
		width: auto;
	}

	.powered-by-headout {
		height: 3.2rem;
		width: auto;
	}
`;

export const LottieWrapper = styled.div<{ setVisible: boolean }>(props => ({
	visibility: props.setVisible ? 'visible' : 'hidden',
	position: props.setVisible ? 'initial' : 'absolute',
}));
