import React from 'react';
import PropTypes from 'prop-types';
import HtmlSection from 'Components/common/htmlSection';
import { fetchCustomHtml } from 'Utils/categoryUtils';

const CustomLandingPage = props => {
	const { categoryId } = props;
	const customHtmlContent = fetchCustomHtml(categoryId);
	return (
		<div className={'custom-page-wrapper'}>
			<HtmlSection
				htmlContent={customHtmlContent}
				disableTranslate={true}
			/>
		</div>
	);
};

CustomLandingPage.propTypes = {
	categoryId: PropTypes.string.isRequired,
};

export default CustomLandingPage;
