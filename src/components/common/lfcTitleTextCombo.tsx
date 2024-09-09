/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TYPE_LABELS from 'Static/typography/labels';

const LfcTitleTextCombo = styled.div`
	margin-bottom: 2rem;

	h2 {
		margin-bottom: 1.25rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
		font-style: italic;
	}
`;

export default LfcTitleTextCombo;
