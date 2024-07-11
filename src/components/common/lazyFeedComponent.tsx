import React from 'react';

import LoadingDots from './loadingDots';
import wrapWithOnVisible from './wrapWithOnVisible';

type OwnProps = {
	visible?: boolean;
	children: React.ReactNode;
};

type Props = OwnProps & typeof LazyFeedComponent.defaultProps;

class LazyFeedComponent extends React.PureComponent<Props> {
	static defaultProps = {
		visible: false,
	};

	render() {
		const { visible, children } = this.props;
		if (visible) {
			return children;
		}
		return <LoadingDots />;
	}
}

const LazyFeedElement = wrapWithOnVisible(LazyFeedComponent, {
	percent: -20,
});

export default LazyFeedElement;
