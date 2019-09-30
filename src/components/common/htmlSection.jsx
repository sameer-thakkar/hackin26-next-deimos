import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import DangerousHTML from '../core/common/dangerousHTML';
import Conditional from '../core/common/conditional';
import { ACTIVE_LANGUAGE_CODES } from 'Constants/constants';

const HtmlSectionFragment = props => {
	const {
		id,
		disableTranslate,
		heading,
		htmlContent = '',
		isCustomPage,
		params: { lang = 'en' },
	} = props;
	const className =
		disableTranslate ||
		(ACTIVE_LANGUAGE_CODES.includes(lang) && lang !== 'en')
			? 'notranslate'
			: 'translate';
	const whiteSpaceStrippedContent = htmlContent.replace(/[\s]+/g, ' ');
	return (
		<div className='html-section' id={id}>
			<Conditional if={heading}>
				<div className='sub-header'>
					<h2>{heading}</h2>
				</div>
			</Conditional>
			<DangerousHTML
				className={`${isCustomPage ? '' : 'html-content'} ${className}`}
				html={whiteSpaceStrippedContent}
			/>
		</div>
	);
};

HtmlSectionFragment.propTypes = {
	id: PropTypes.string,
	heading: PropTypes.string,
	params: PropTypes.object.isRequired,
	htmlContent: PropTypes.string.isRequired,
	disableTranslate: PropTypes.bool,
	isCustomPage: PropTypes.bool,
};

const HtmlSection = withRouter(HtmlSectionFragment);

export default HtmlSection;
