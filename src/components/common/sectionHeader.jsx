import React from 'react';
import PropTypes from 'prop-types';
import Conditional from './conditional';

/**
 * This core component implements a section header with the
 * ability to add custom call to action elements via children
 *
 * @NOTE: Use "block" classes to allow overrides
 */
const SectionHeader = props => {
	const {
		title,
		subtitle,
		description,
		children,
		titleStyleClassName,
		headingType,
	} = props;
	const computedTitleClassName = `block core-text-header core-section-header ${titleStyleClassName}`;
	return (
		<div className='core-section-header-container'>
			<div className='core-section-header-main-content'>
				<div className='core-section-text-container'>
					<Conditional if={title}>
						{headingType === 'h1' ? (
							<h1 className={computedTitleClassName}>{title}</h1>
						) : (
							<h2 className={computedTitleClassName}>{title}</h2>
						)}
					</Conditional>
					<p className='block core-text core-section-text'>
						{subtitle}
					</p>
				</div>
				<div className='core-section-cta'>{children}</div>
			</div>
			<hr className='core-section-underline' />
			<p className='block core-text core-section-text'>{description}</p>
		</div>
	);
};

SectionHeader.propTypes = {
	title: PropTypes.string.isRequired,
	subtitle: PropTypes.string,
	description: PropTypes.string,
	children: PropTypes.node,
	headingType: PropTypes.oneOf(['h1', 'h2']),
	titleStyleClassName: PropTypes.string,
};

SectionHeader.defaultProps = {
	titleStyleClassName: '',
	headingType: 'h2',
};

export default SectionHeader;
