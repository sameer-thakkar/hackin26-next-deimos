/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const MobileCarouselContainer = styled.div`
	display: flex;
	padding: 0 0.75rem;
	overflow-x: auto;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

const MobileCarousel = ({ children }: any) => {
	return <MobileCarouselContainer>{children}</MobileCarouselContainer>;
};

export default MobileCarousel;
