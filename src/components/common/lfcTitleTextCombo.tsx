import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import TYPE_LABELS from 'Static/typography/labels';

const LfcTitleTextCombo = styled.div`
	margin-bottom: 3.2rem;

	h2 {
		margin-bottom: 2rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
		font-style: italic;
	}
`;

export default LfcTitleTextCombo;
