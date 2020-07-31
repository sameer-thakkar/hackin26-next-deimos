import React from 'react';
import PropTypes from 'prop-types';
import SectionHeader from './sectionHeader';

const FeedSectionHeader = props => {
	const { title, children, ...otherProps } = props;
	return (
		<SectionHeader
			title={title}
			titleStyleClassName='feed-section-header-title'
			{...otherProps}
		>
			{children}
		</SectionHeader>
	);
};

FeedSectionHeader.propTypes = {
	title: PropTypes.string.isRequired,
	children: PropTypes.node,
};

export default FeedSectionHeader;
