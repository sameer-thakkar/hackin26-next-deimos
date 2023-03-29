import React from 'react';

import OnVisible from './onVisible';

const wrapWithOnVisible = (WrappedComp, onVisibleProps) => {
	class Wrapper extends React.PureComponent {
		constructor(...args) {
			super(...args);
			this.state = { visible: false };
		}
		onVisibilityChange = visible => {
			this.setState({ visible });
		};
		render() {
			return (
				<OnVisible
					onChange={this.onVisibilityChange}
					{...onVisibleProps}
				>
					<WrappedComp visible={this.state.visible} {...this.props} />
				</OnVisible>
			);
		}
	}
	return Wrapper;
};

export default wrapWithOnVisible;
