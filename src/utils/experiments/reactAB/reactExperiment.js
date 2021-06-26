import React from 'react';
import PropTypes from 'prop-types';
import { resolveBucket } from '../experimentUtils';

class Experiment extends React.Component {
	displayName = 'Experiment';

	static propTypes = {
		children: PropTypes.array.isRequired,
		onChoice: PropTypes.func.isRequired,
		experiment: PropTypes.object.isRequired,
		cookies: PropTypes.object.isRequired,
	};

	componentDidMount() {
		const variant = this.variant;
		this.selectedTourIndex = this.getTourIndex(variant);
		if (this.selectedTourIndex === -1) {
			this.chooseTour();
		}
	}

	getTourIndex(variantName) {
		const { children } = this.props;
		for (let i = 0; i < children.length; i += 1) {
			if (variantName === children[i].props.name) {
				return i;
			}
		}
		return -1;
	}

	chooseTour() {
		const { experiment, cookies, onChoice } = this.props;
		const variant = resolveBucket(experiment, cookies);
		const index = this.getTourIndex(variant);
		this.selectedTourIndex = index;
		this.variant = variant;
		onChoice({ experiment: experiment.experimentName, variant, index });
		return index;
	}

	selectedTourIndex = -1;

	render() {
		return this.props.children[this.selectedTourIndex];
	}
}

export default Experiment;
