import React from 'react';
import PropTypes from 'prop-types';

import { resolveBucket } from '../experimentUtils';

class Experiment extends React.Component {
	displayName = 'Experiment';

	static propTypes = {
		children: PropTypes.array,
		onChoice: PropTypes.func,
		experiment: PropTypes.object,
		cookies: PropTypes.object,
	};

	componentDidMount() {
		const variant = (this as any).variant;
		this.selectedTourIndex = this.getTourIndex(variant);
		if (this.selectedTourIndex === -1) {
			this.chooseTour();
		}
	}

	getTourIndex(variantName: any) {
		const { children } = this.props;
		for (let i = 0; i < (children as any).length; i += 1) {
			// @ts-expect-error TS(2533): Object is possibly 'null' or 'undefined'.
			if (variantName === children[i].props.name) {
				return i;
			}
		}
		return -1;
	}

	chooseTour() {
		// @ts-expect-error TS(2339): Property 'experiment' does not exist on type 'Read... Remove this comment to see the full error message
		const { experiment, cookies, onChoice } = this.props;
		const variant = resolveBucket(experiment, cookies);
		const index = this.getTourIndex(variant);
		this.selectedTourIndex = index;
		(this as any).variant = variant;
		onChoice({ experiment: experiment.experimentName, variant, index });
		return index;
	}

	selectedTourIndex = -1;

	render() {
		// @ts-expect-error TS(2533): Object is possibly 'null' or 'undefined'.
		return this.props.children[this.selectedTourIndex];
	}
}

export default Experiment;
