
import React from 'react';

import { strings } from 'Constants/strings';

import LSpan from './localizedTags/localizedSpan';

type Props = {
    id?: string;
    onToggleChanged?: (...args: any[]) => any;
    isYesSelected?: boolean;
};

// @ts-expect-error TS(2339): Property 'slabWidth' does not exist on type 'Props... Remove this comment to see the full error message
const ToggleButton = ({ onToggleChanged, isYesSelected, slabWidth }: Props) => (
	<div className='toggle-button-wrapper'>
		<div
			className={`button-container no-button ${
				!isYesSelected ? 'selected' : ''
			}`}
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onClick={() => onToggleChanged(false)}
			style={{ width: slabWidth }}
		>
			<LSpan
				className={`button-text ${!isYesSelected ? 'selected' : ''}`}
			>
				{strings.NO}
			</LSpan>
		</div>
		<div
			className={`button-container ${isYesSelected ? 'selected' : ''}`}
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onClick={() => onToggleChanged(true)}
			style={{ width: slabWidth }}
		>
			<LSpan className={`button-text ${isYesSelected ? 'selected' : ''}`}>
				{strings.YES}
			</LSpan>
		</div>
	</div>
);

export default ToggleButton;
