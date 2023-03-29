import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

const Heading = ({ className, children, headingDesc }, ref) => (
	<div ref={ref} className={`heading-wrapper ${className}`}>
		<div className='heading'>{children}</div>
		<Conditional if={headingDesc}>
			<p className='heading-desc'>
				<LSpan className={'heading-desc-text'}>{headingDesc}</LSpan>
			</p>
		</Conditional>
	</div>
);

Heading.propTypes = {
	headingDesc: PropTypes.string,
	children: PropTypes.node,
	headingType: PropTypes.oneOf(['h1', 'h2']),
	className: PropTypes.string,
};

Heading.defaultProps = {
	headingType: 'h2',
};

export default forwardRef(Heading);
