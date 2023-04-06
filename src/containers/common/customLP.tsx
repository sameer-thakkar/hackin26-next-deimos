import React from 'react';

import HtmlSection from 'Components/common/htmlSection';

// @ts-expect-error TS(2305): Module '"Utils/categoryUtils"' has no exported mem... Remove this comment to see the full error message
import { fetchCustomHtml } from 'Utils/categoryUtils';

type Props = {
	categoryId?: string;
};

const CustomLandingPage = (props: Props) => {
	const { categoryId } = props;
	const customHtmlContent = fetchCustomHtml(categoryId);
	return (
		<div className={'custom-page-wrapper'}>
			<HtmlSection
				// @ts-expect-error TS(2322): Type '{ htmlContent: any; disableTranslate: boolea... Remove this comment to see the full error message
				htmlContent={customHtmlContent}
				disableTranslate={true}
			/>
		</div>
	);
};

export default CustomLandingPage;
