import React from 'react';
import { findDOMNode } from 'react-dom';
import hoistNonReactStatic from 'hoist-non-react-statics';

/* eslint no-underscore-dangle: 0 */
const enhanceWithClickOutside = function enhanceWithClickOutside(
	WrappedComponent,
) {
	const componentName = WrappedComponent.displayName || WrappedComponent.name;

	class EnhancedComponent extends React.Component {
		constructor(props) {
			super(props);
			this.handleClickOutside = this.handleClickOutside.bind(this);
		}

		componentDidMount() {
			document.addEventListener('click', this.handleClickOutside, true);
		}

		componentWillUnmount() {
			document.removeEventListener(
				'click',
				this.handleClickOutside,
				true,
			);
		}
		isTypeFunction = t => typeof t === 'function';

		handleClickOutside(e) {
			const domNode = this.__domNode;
			const isWrappedComponentVisible = domNode?.clientHeight > 0;
			if (
				(!domNode ||
					(this.isTypeFunction(domNode.contains) &&
						!domNode.contains(e.target))) &&
				this.isTypeFunction(
					this.__wrappedComponent.handleClickOutside,
				) &&
				isWrappedComponentVisible
			) {
				this.__wrappedComponent.handleClickOutside(e);
			}
		}

		render() {
			return (
				<WrappedComponent
					{...this.props}
					ref={c => {
						this.__wrappedComponent = c;
						// eslint-disable-next-line react/no-find-dom-node
						this.__domNode = findDOMNode(c);
					}}
				/>
			);
		}
	}

	EnhancedComponent.displayName = `Wrapped${componentName}`;

	return hoistNonReactStatic(EnhancedComponent, WrappedComponent);
};

export default enhanceWithClickOutside;
