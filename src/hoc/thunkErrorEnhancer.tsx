import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import { clearThunkErrorByCategory } from 'Actions/thunkErrors';

const enhanceWithThunkErrors = (WrappedComponent: any, errorCategory: any) => {
	const componentName = WrappedComponent.displayName || WrappedComponent.name;

	const EnhancedComponentElems = class extends React.Component {
		static propTypes = {
			clearThunkError: PropTypes.func,
			error: PropTypes.object,
		};
		componentDidUpdate() {
			// @ts-expect-error TS(2339): Property 'error' does not exist on type 'Readonly<... Remove this comment to see the full error message
			const { error } = this.props;
			if (!error) {
				return;
			}
			(this as any).node.handleThunkError(error);
			// this.props.clearThunkError(errorCategory);
		}
		componentWillUnmount() {
			(this.props as any).clearThunkError(errorCategory);
		}
		onMounted(node: any) {
			(this as any).node = node;
		}
		render() {
			// Wraps the input component in a container, without mutating it. Good!
			return (
				<WrappedComponent
					// @ts-expect-error TS(7006): Parameter 'node' implicitly has an 'any' type.
					ref={node => this.onMounted(node)}
					{...this.props}
				/>
			);
		}
	};

	const mapStateToProps = (state: any) => {
		const error = state?.thunkErrorStore?.byCategory?.[errorCategory];
		return {
			error,
		};
	};

	const mapDispatchToProps = (dispatch: any) => ({
		clearThunkError(category: any) {
			dispatch(clearThunkErrorByCategory(category));
		},
	});

	const EnhancedComponent = connect(
		mapStateToProps,
		mapDispatchToProps,
	)(EnhancedComponentElems);
	EnhancedComponent.displayName = `Wrapped${componentName}`;
	return EnhancedComponent;
};

export default enhanceWithThunkErrors;
