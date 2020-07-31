import React from 'react';
import PropTypes from 'prop-types';
import wrapWithOnVisible from './wrapWithOnVisible';
import LoadingDots from './loadingDots';

class LazyFeedComponent extends React.PureComponent {
	render() {
		const { visible, children } = this.props;
		if (visible) {
			return children;
		}
		return <LoadingDots />;
	}
}

LazyFeedComponent.defaultProps = {
	visible: false,
};

LazyFeedComponent.propTypes = {
	visible: PropTypes.bool,
	children: PropTypes.node.isRequired,
};

const LazyFeedElement = wrapWithOnVisible(LazyFeedComponent, {
	percent: -20,
});

export default LazyFeedElement;
