import React from 'react';
import EnvUtils from 'Utils/envUtils';

/**
 * Renders null on server side rendering for the given WrappedComponent
 *
 * @param WrappedComp which we don't want to render on the server
 */
const noSSR = WrappedComp =>
	class extends React.Component {
		state = {
			isClientSide: false,
		};

		componentDidMount() {
			this.setState({
				isClientSide: true,
			});
		}

		render() {
			if (EnvUtils.isServer()) {
				return null;
			}
			const { isClientSide } = this.state;
			return isClientSide ? <WrappedComp {...this.props} /> : null;
		}
	};

export default noSSR;
