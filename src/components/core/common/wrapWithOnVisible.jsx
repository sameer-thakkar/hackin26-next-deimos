import React from 'react';
import OnVisible from './onVisible';

const wrapWithOnVisible = (WrappedComp, onVisibleProps) => {
	class Wrapper extends React.PureComponent {
		constructor(...args) {
			super(...args);
			this.state = { visible: true };
		}
		onVisibilityChange = visible => {
			this.setState({ visible });
		};
		render() {
			return (
				<WrappedComp visible={this.state.visible} {...this.props} />
			);
		}
	}
	return Wrapper;
};

export default wrapWithOnVisible;


{/*<OnVisible*/}
{/*	onChange={this.onVisibilityChange}*/}
{/*	{...onVisibleProps}*/}
{/*>*/}
{/*	<WrappedComp visible={this.state.visible} {...this.props} />*/}
{/*</OnVisible>*/}
