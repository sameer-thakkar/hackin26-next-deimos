import React from 'react';
import PropTypes from 'prop-types';

import { BOOKING_STATUS } from 'Constants/constants';

export default (Component: any) =>
	class WithRedirectChecker extends React.Component {
		static propTypes = {
			booking: PropTypes.object,
			router: PropTypes.object,
			route: PropTypes.object,
		};

		componentDidMount() {
			const that = this;
			// for some reason, `this` is getting set to `window` if not caught in a variable
			window.onbeforeunload = () => {
				try {
					const status = (that.props as any).booking.bookingResponse
						.status;
					if (status === BOOKING_STATUS.PENDING) {
						return true; // makes the browser prompt a confirmation window
					}
					return undefined; // only way for browser to actually close the window
				} catch (_e) {
					return undefined;
				}
			};
			(that.props as any).router.setRouteLeaveHook(
				(that.props as any).route,
				that.routerWillLeave.bind(that),
			);
		}

		routerWillLeave(_nextState: any) {
			// return false to prevent a transition w/o prompting the user,
			// or return a string to allow the user to decide:
			// return `null` or nothing to let other hooks to be executed
			//
			// NOTE: if you return true, other hooks will not be executed!
			try {
				const status = (this.props as any).booking.bookingResponse
					.status;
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
