import React from 'react';
import PropTypes from 'prop-types';
import Conditional from './conditional';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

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
							<LH1 className={computedTitleClassName}>
								{title}
							</LH1>
						) : (
							<LH2 className={computedTitleClassName}>
								{title}
							</LH2>
						)}
					</Conditional>
					<Conditional if={subtitle}>
						<p className='block core-text core-section-text'>
							{subtitle}
						</p>
					</Conditional>
				</div>
				<Conditional if={children}>
					<div className='core-section-cta'>{children}</div>
				</Conditional>
			</div>
			<Conditional if={description}>
				<p className='block core-text core-section-text'>
					{description}
				</p>
			</Conditional>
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
