import React from 'react';
import PropTypes from 'prop-types';

const PageLoader = ({ className, textToDisplay }) => (
	<div className={!className ? 'page-loader' : `page-loader ${className}`}>
		{textToDisplay ? (
			<div className='loader-text'>{textToDisplay}</div>
		) : (
			<div className='loader-container'>
				<div className='spinning-loader' />
				<div className='loader-text'>Loading...</div>
			</div>
		)}
	</div>
);

export const emptyPageLoader = () => null;

PageLoader.propTypes = {
	className: PropTypes.string,
	textToDisplay: PropTypes.string,
};

export default PageLoader;
