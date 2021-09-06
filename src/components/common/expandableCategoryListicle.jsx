import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';

const ExpandableCategoryListicle = ({ listicles, maxElementsVisible }) => {
	const [listiclesToRender, setListicles] = React.useState([]);

	React.useEffect(() => {
		const ShowAllElement = () => (
			<a
				className='listicle show-all active'
				onClick={() => setListicles(listicles)}
			>
				{strings.SHOW_ALL}
			</a>
		);

		if (listicles.length < maxElementsVisible) {
			setListicles(listicles);
		} else {
			let newListicles = listicles.slice(0, maxElementsVisible - 1);
			newListicles = [...newListicles, <ShowAllElement />];
			setListicles(newListicles);
		}
	}, [listicles, maxElementsVisible]);

	return <>{listiclesToRender}</>;
};

ExpandableCategoryListicle.propTypes = {
	listicles: PropTypes.array,
	maxElementsVisible: PropTypes.number,
};

export default ExpandableCategoryListicle;
