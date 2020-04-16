import React from 'react';
import PropTypes from 'prop-types';

import CategoryListicles from './helpPageCategoryListicles';

const MAX_ELEMENTS_VISIBLE = 5;

const getListicleCategoryElements = data => {
	const listicles = data.map(({ NAME, SRC }, index) => {
		return (
			<a
				className='listicle'
				key={index}
				href={SRC}
				target='_blank'
				rel='noopener noreferrer'
			>
				{NAME}
			</a>
		);
	});
	return (
		<CategoryListicles
			maxElementsVisible={MAX_ELEMENTS_VISIBLE}
			listicles={listicles}
		/>
	);
};

const getListicleCategory = data => {
	const listicles = data.map(({ HEADING, OPTIONS }, index) => {
		return (
			<div key={index} className='listicle-category'>
				<h2>{HEADING}</h2>
				{getListicleCategoryElements(OPTIONS)}
			</div>
		);
	});
	return listicles;
};

const Listicles = ({ data }) => {
	return <div className='listicle-wrapper'>{getListicleCategory(data)}</div>;
};

Listicles.propTypes = {
	data: PropTypes.any,
};

export default Listicles;
