import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';

const Heading = ({ className, children, headingDesc }) => (
	<div className={`heading-wrapper ${className}`}>
		<div className='heading'>
			<span className='heading-spacing' />
			<LSpan>{children}</LSpan>
		</div>
		<Conditional if={headingDesc}>
			<p className='heading-desc'>
				<LSpan>{headingDesc}</LSpan>
			</p>
		</Conditional>
	</div>
);

Heading.propTypes = {
	headingDesc: PropTypes.string,
	children: PropTypes.node,
	headingType: PropTypes.oneOf(['h1', 'h2']),
	className: PropTypes.string.isRequired,
};

Heading.defaultProps = {
	headingType: 'h2',
};

export default Heading;
