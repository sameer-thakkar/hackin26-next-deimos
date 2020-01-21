import React from 'react';
import hoistStatics from 'hoist-non-react-statics';
import EnvUtils from 'Utils/envUtils';
import requestAnimationFrame from 'Utils/requestAnimFrameShimLayer';

let IS_FIRST_RENDER = true;

const loaderUntilDeferred = (Comp, LoaderComp) => {
	class DeferredComponent extends React.PureComponent {
		constructor(...args) {
			super(...args);
			this.state = {
				showComponent: false,
			};
			this.mounted = false;
		}

		componentDidMount() {
			this.mounted = true;
			if (EnvUtils.isServer() || IS_FIRST_RENDER) this.showComp();
			if (IS_FIRST_RENDER) IS_FIRST_RENDER = false;
			// this.doNextFrame(() => this.doNextFrame(this.showComp));
		}

		componentWillUnmount() {
			this.mounted = false;
		}

		doNextFrame = func => {
			requestAnimationFrame(func);
		};

		showComp = () => {
			if (this.mounted) this.setState({ showComponent: true });
		};

		render() {
			return this.state.showComponent ? (
				<Comp {...this.props} />
			) : (
				<LoaderComp />
			);
		}
	}
	return hoistStatics(DeferredComponent, Comp);
};

export default loaderUntilDeferred;
