import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { strings } from 'Constants/strings';

const PageLoader = ({ className, textToDisplay, shouldOverlay = false }) => (
	<div
		className={classNames({
			'page-loader': true,
			[className]: !!className,
			overlay: shouldOverlay,
		})}
	>
		{textToDisplay ? (
			<div className='loader-text'>{textToDisplay}</div>
		) : (
			<div className='loader-container'>
				<div className='spinning-loader' />
				<div className='loader-text'>{strings.LOADING}</div>
			</div>
		)}
	</div>
);

PageLoader.propTypes = {
	className: PropTypes.string,
	textToDisplay: PropTypes.string,
	shouldOverlay: PropTypes.bool,
};

export default PageLoader;
