import React, { forwardRef } from 'react';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

type Props = {
	headingDesc?: string;
	children?: React.ReactNode;
	headingType?: 'h1' | 'h2';
	className?: string;
	dataQAMarker?: string;
};

const Heading = (
	{
		className,
		children,
		headingDesc = '',
		dataQAMarker = 'qaid-heading',
	}: Props,
	ref: any,
) => (
	<div
		data-qa-marker={dataQAMarker}
		ref={ref}
		className={`heading-wrapper ${className}`}
	>
		<div className='heading'>{children}</div>

		<Conditional if={headingDesc}>
			<p className='heading-desc'>
				<LSpan className={'heading-desc-text'}>{headingDesc}</LSpan>
			</p>
		</Conditional>
	</div>
);

Heading.defaultProps = {
	headingType: 'h2',
};

// @ts-expect-error TS(2345): Argument of type '{ ({ className, children, headin... Remove this comment to see the full error message
export default forwardRef(Heading);
