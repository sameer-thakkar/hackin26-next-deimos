import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const StyledBanner = styled.div<{ imageUrl: string; international: boolean }>`
	background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0) 23.75%,
			rgba(0, 0, 0, 0.62) 100%
		),
		url(${({ imageUrl }) => imageUrl});
	background-size: cover;
	background-position: 0% 60%;
	width: 100%;
	height: 400px;
	position: relative;
	display: flex;
	align-items: center;
	@media (max-width: 768px) {
		height: ${({ international }) => (international ? '330' : '210')};
	}
`;

const Banner: React.FC<
	React.PropsWithChildren<{ imageUrl: string; international?: boolean }>
> = ({ imageUrl, international = false, children }) => {
	return (
		<StyledBanner imageUrl={imageUrl} international={international}>
			{children}
		</StyledBanner>
	);
};

export default Banner;
