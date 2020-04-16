import React from 'react';
import PropTypes from 'prop-types';

const ShowAllElement = props => (
	<a className='listicle active' onClick={props.showAllListicles}>
		Show all
	</a>
);

ShowAllElement.propTypes = {
	showAllListicles: PropTypes.func.isRequired,
};

export default class ExpandableCategoryListicle extends React.Component {
	static propTypes = {
		listicles: PropTypes.array.isRequired,
		maxElementsVisible: PropTypes.number.isRequired,
	};

	constructor(props) {
		super(props);
		this.state = {
			listicles: [],
		};
	}

	componentDidMount() {
		const { listicles, maxElementsVisible } = this.props;
		if (listicles.length < maxElementsVisible) {
			this.setState({ listicles });
		} else {
			let newListicles = listicles.slice(0, maxElementsVisible - 1);
			newListicles = [
				...newListicles,
				<ShowAllElement showAllListicles={this.showAllListicles} />,
			];
			this.setState({ listicles: newListicles });
		}
	}

	showAllListicles = () => {
		const { listicles } = this.props;
		this.setState({ listicles });
	};

	render() {
		const { listicles } = this.state;
		return <>{listicles}</>;
	}
}
