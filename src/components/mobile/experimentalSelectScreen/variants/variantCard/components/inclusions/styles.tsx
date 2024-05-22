import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const InclusionSectionWrapper = styled.div`
	padding: 0.75rem;
	border-top: 0.0625rem solid #f0f0f0;
	background: #f8f8f880;
	max-height: 31.25rem;
	overflow: hidden;
	transition: max-height 300ms cubic-bezier(0.7, 0, 0.3, 1);
	ul {
		.bullet-container {
			width: 0.75rem;
			div {
				height: 0.25rem;
				width: 0.25rem;
				background: ${colors.GREY.G3};
				margin: 0 auto;
				border-radius: 50%;
				margin-top: 0.5rem;
			}
		}

		li {
			display: flex;
			align-items: start;
			gap: 0.25rem;
			margin-bottom: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)}
		}
	}
`;
