// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const Loader = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	width: 100%;
	color: ${colors.PURPS};
	&.loader {
		height: 3rem;
	}
`;

export const StyledContainer = styled.div`
	div:first-child {
		margin-top: 0 !important;
	}
`;
