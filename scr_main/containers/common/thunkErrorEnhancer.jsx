import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Actions */
import { clearThunkErrorByCategory } from 'Actions/thunkErrors';

const enhanceWithThunkErrors = (WrappedComponent, errorCategory) => {
	const componentName = WrappedComponent.displayName || WrappedComponent.name;

	const EnhancedComponentElems = class extends React.Component {
		static propTypes = {
			clearThunkError: PropTypes.func.isRequired,
			error: PropTypes.object,
		};
		componentDidUpdate() {
			const { error } = this.props;
			if (!error) {
				return;
			}
			this.node.handleThunkError(error);
			// this.props.clearThunkError(errorCategory);
		}
		componentWillUnmount() {
			this.props.clearThunkError(errorCategory);
		}
		onMounted(node) {
			this.node = node;
		}
		render() {
			// Wraps the input component in a container, without mutating it. Good!
			return (
				<WrappedComponent
					ref={node => this.onMounted(node)}
					{...this.props}
				/>
			);
		}
	};

	const mapStateToProps = state => {
		const error = state.getIn([
			'thunkErrorStore',
			'byCategory',
			errorCategory,
		]);
		return {
			error,
		};
	};

	const mapDispatchToProps = dispatch => ({
		clearThunkError(category) {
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
