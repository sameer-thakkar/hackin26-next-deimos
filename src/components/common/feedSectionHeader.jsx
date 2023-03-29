import PropTypes from 'prop-types';

import SectionHeader from './sectionHeader';
import { TrackScrollIntoView } from './trackInViewWrapper';

const FeedSectionHeader = props => {
	const { title, children, onScrollIntoView, ...otherProps } = props;

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<SectionHeader
				title={title}
				titleStyleClassName={'feed-section-header-title'}
				{...otherProps}
			>
				{children}
			</SectionHeader>
		</TrackScrollIntoView>
	);
};

FeedSectionHeader.propTypes = {
	title: PropTypes.string,
	headingType: PropTypes.string,
	subtitle: PropTypes.string,
	description: PropTypes.string,
	children: PropTypes.node,
	newDesignSystem: PropTypes.bool,
	onScrollIntoView: PropTypes.func,
};

export default FeedSectionHeader;
