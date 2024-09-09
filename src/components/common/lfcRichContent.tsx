// @ts-nocheck
import { RichText } from 'prismic-reactjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const StyledRichContent = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	line-height: 1.6;
	color: ${colors.GREY_DS.G2};

	@media (max-width: 768px) {
		h2 {
			font-size: 16px;
		}
	}
`;

const RichContent = ({ render }: any) => {
	if (
		typeof render === 'object' &&
		RichText.asText(render).trim().length === 0
	) {
		return null;
	}

	return (
		<StyledRichContent>
			<RichText render={render} htmlSerializer={null} />
		</StyledRichContent>
	);
};

export default RichContent;
