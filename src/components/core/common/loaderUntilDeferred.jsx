import React from 'react';
import hoistStatics from 'hoist-non-react-statics';
import EnvUtils from 'Utils/envUtils';
import requestAnimationFrame from 'Utils/requestAnimFrameShimLayer';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
let IS_FIRST_RENDER = true;

const loaderUntilDeferred = (
	Comp,
	LoaderComp,
	waitForGoogleOptimize = false,
) => {
	class DeferredComponent extends React.PureComponent {
		static propTypes = {
			gtm: PropTypes.object,
		};

		constructor(...args) {
			super(...args);
			this.state = {
				isComponentMounted: false,
				loadComponent: false,
			};
			this.mounted = false;
		}

		componentDidMount() {
			this.mounted = true;
			if (EnvUtils.isServer() || IS_FIRST_RENDER) this.showComp();
			if (IS_FIRST_RENDER) IS_FIRST_RENDER = false;
			this.doNextFrame(() => this.doNextFrame(this.showComp));
			this.loadGoolgeOptimizeFromStore();
		}

		componentWillUnmount() {
			this.mounted = false;
		}

		doNextFrame = func => {
			requestAnimationFrame(func);
		};

		showComp = () => {
			if (this.mounted) this.setState({ isComponentMounted: true });
		};

		// Check for google optimize every 50ms for 4sec
		gtmPolling = () => {
			let time = 0;
			const intervalId = setInterval(() => {
				const { gtm } = this.props;
				const { loadComponent } = gtm || {};
				if (
					loadComponent ||
					(typeof window !== 'undefined' &&
						typeof window.experiments !== 'undefined')
				) {
					this.setState({ loadComponent: true });
					clearInterval(intervalId);
				}
				if (time > 2000) {
					this.setState({ loadComponent: true });
					clearInterval(intervalId);
				}
				time += 50;
			}, 50);
		};

		// If in store, pick it up. Else wait for to google optimize to load
		loadGoolgeOptimizeFromStore = () => {
			this.gtmPolling();
		};

		render() {
			return this.state.isComponentMounted &&
				(this.state.loadComponent || !waitForGoogleOptimize) ? (
				<Comp {...this.props} />
			) : (
				<LoaderComp />
			);
		}
	}
	const mapStateToProps = (state, _ownProps) => {
		const gtm = state.get('gtm');
		return {
			gtm,
		};
	};

	return connect(mapStateToProps)(hoistStatics(DeferredComponent, Comp));
};

export default loaderUntilDeferred;
