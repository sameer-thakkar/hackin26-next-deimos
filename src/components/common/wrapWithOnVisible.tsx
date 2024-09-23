import React from 'react';

import OnVisible from './onVisible';

const wrapWithOnVisible = (WrappedComp: any, onVisibleProps: any) => {
	class Wrapper extends React.PureComponent {
		// @ts-expect-error TS(7019): Rest parameter 'args' implicitly has an 'any[]' ty... Remove this comment to see the full error message
		constructor(...args) {
			// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
			super(...args);
			this.state = { visible: false };
		}
		onVisibilityChange = (visible: any) => {
			this.setState({ visible });
		};
		render() {
			return (
				// @ts-expect-error
				<OnVisible
					onChange={this.onVisibilityChange}
					{...onVisibleProps}
				>
					<WrappedComp
						visible={(this.state as any).visible}
						{...this.props}
					/>
				</OnVisible>
			);
		}
	}
	return Wrapper;
};

export default wrapWithOnVisible;
