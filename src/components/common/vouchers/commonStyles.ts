/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const LineDivider = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	margin: 24px 0;

	@media only screen and (min-width: 720px), print {
		border-color: ${colors.GREY_DS.G3};
		border-style: solid;
		margin: 16px 0;
	}
`;
