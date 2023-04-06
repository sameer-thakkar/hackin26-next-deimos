import React from 'react';
import styled from 'styled-components';

import { StarEmptySvg, StarFullSvg, StarHalfSvg } from 'Assets/svg/star';

const StarContainer = styled.div`
	display: inline-block;
	margin-right: 0.2rem;

	:last-child {
		margin-right: 0;
	}
`;

const StarSvg = ({ fillValue, fillColor }: any) => {
	if (fillValue < 0.25) {
		return <StarEmptySvg />;
	} else if (fillValue < 0.75) {
		return <StarHalfSvg fill={fillColor} />;
	}
	// @ts-expect-error TS(2322): Type '{ fill: any; }' is not assignable to type 'I... Remove this comment to see the full error message
	return <StarFullSvg fill={fillColor} />;
};

const Star = ({ fillValue, fillColor }: any) => (
	<StarContainer>
		<StarSvg fillValue={fillValue} fillColor={fillColor} />
	</StarContainer>
);

export default Star;
