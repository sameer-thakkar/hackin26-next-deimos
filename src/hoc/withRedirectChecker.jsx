import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_STATUS } from 'Constants/constants';

export default Component =>
	class WithRedirectChecker extends React.Component {
		static propTypes = {
			booking: PropTypes.object,
			router: PropTypes.object.isRequired,
			route: PropTypes.object.isRequired,
		};

		componentDidMount() {
			const that = this;
			// for some reason, `this` is getting set to `window` if not caught in a variable
			window.onbeforeunload = () => {
				try {
					const status = that.props.booking.bookingResponse.status;
					if (status === BOOKING_STATUS.PENDING) {
						return true; // makes the browser prompt a confirmation window
					}
					return undefined; // only way for browser to actually close the window
				} catch (_e) {
					return undefined;
				}
			};
			that.props.router.setRouteLeaveHook(
				that.props.route,
				that.routerWillLeave.bind(that),
			);
		}

		routerWillLeave(_nextState) {
			// return false to prevent a transition w/o prompting the user,
			// or return a string to allow the user to decide:
			// return `null` or nothing to let other hooks to be executed
			//
			// NOTE: if you return true, other hooks will not be executed!
			try {
				const status = this.props.booking.bookingResponse.status;
				if (status === BOOKING_STATUS.PENDING) {
					return false;
				}
				return null;
			} catch (_e) {
				return null;
			}
		}

		render() {
			return <Component {...this.props} />;
		}
	};
