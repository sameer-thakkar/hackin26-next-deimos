/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import Conditional from 'Components/common/conditional';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/**
 * This core component implements a section header with the
 * ability to add custom call to action elements via children
 *
 * @NOTE: Use "block" classes to allow overrides
 */

const TitleText = styled.h1`
	&.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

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
							<TitleText className={computedTitleClassName}>
								{title}
							</TitleText>
						) : (
							<TitleText
								className={computedTitleClassName}
								as={'h2'}
							>
								{title}
							</TitleText>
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
	title: PropTypes.string,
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
