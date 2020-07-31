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
		this.selectedVariantIndex = this.getVariantIndex(variant);
		if (this.selectedVariantIndex === -1) {
			this.chooseVariant();
		}
	}

	getVariantIndex(variantName) {
		const { children } = this.props;
		for (let i = 0; i < children.length; i += 1) {
			if (variantName === children[i].props.name) {
				return i;
			}
		}
		return -1;
	}

	chooseVariant() {
		const { experiment, cookies, onChoice } = this.props;
		const variant = resolveBucket(experiment, cookies);
		const index = this.getVariantIndex(variant);
		this.selectedVariantIndex = index;
		this.variant = variant;
		onChoice({ experiment: experiment.experimentName, variant, index });
		return index;
	}

	selectedVariantIndex = -1;

	render() {
		return this.props.children[this.selectedVariantIndex];
	}
}

export default Experiment;
