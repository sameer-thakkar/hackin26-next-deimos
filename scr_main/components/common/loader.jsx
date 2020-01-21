import React from 'react';
import PropTypes from 'prop-types';

class Loader extends React.Component {
	static propTypes = {
		fetchingStatus: PropTypes.number.isRequired,
	};

	constructor(props, context) {
		super(props, context);
		this.state = { className: '' };
	}

	componentDidMount() {
		this.updateAndSetState(this.props);
	}

	componentWillReceiveProps(newProps) {
		if (this.props.fetchingStatus > 0 !== newProps.fetchingStatus > 0) {
			this.updateAndSetState(newProps);
		}
	}

	updateAndSetState(props) {
		const state = this.state;
		const timeForTransitions = 500;
		if (props.fetchingStatus === 0) {
			if (state.className === '') {
				// nothing to do here.
			} else if (state.className === 'start') {
				// it was in running stage, its going to finish
				state.className = 'finish';
				// we need to trigger it back to '' so that next increment shows it perfectly
				setTimeout(() => {
					this.updateAndSetState(this.props);
				}, timeForTransitions);
			} else if (state.className === 'finish') {
				state.className = '';
			}
		} else if (props.fetchingStatus >= 1) {
			// api call under progress
			if (state.className === '') {
				state.className = 'start';
			} else if (state.className === 'start') {
				// nothing to do here
			} else if (state.className === 'finish') {
				// first we need to set it to '' then do the update again in some ms.
				state.className = '';
				setTimeout(() => {
					this.updateAndSetState(this.props);
				}, timeForTransitions);
			}
		}

		this.setState(state);
	}

	render() {
		return <div className={`loader ${this.state.className}`} />;
	}
}

export default Loader;
