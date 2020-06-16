/* Node Dependencies */
import React from 'react';
import PlatformUtils from 'Utils/platformUtils';
/* Components/Containers */
import AttractionTracker from 'Components/common/attractionTrackerPage';
/* Constants */
import { AIRTABLE_BASE_LINK } from 'Constants/constants';

const AttractionTrackerPage = (props) => {
	const isMobile = !PlatformUtils.isDesktop();
	return (
		<>
			<AttractionTracker {...props} isMobile={isMobile} />
		</>
	);
};

AttractionTrackerPage.getInitialProps = async () => {
	const AIRTABLE_API_KEY = process.env.NEXT_PUBLIC_AIRTABLE_API_KEY || '';

	/**
	 * Airtable Base Link - https://airtable.com/tbl1Gj1UQ9veuWXJy/viw1LIfKZCx6w2L5U
	 *
	 * Contact Atish for access or more information
	 *
	 * The slug '/International/recpoBYxWUqHVsEZC' is for the
	 * Attraction Tracker Record on the International Table
	 */
	const { fields } = await fetch(
		`${AIRTABLE_BASE_LINK}/International/recpoBYxWUqHVsEZC`,
		{
			headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` },
		},
	).then((r) => r.json());

	return {
		metaDescription: fields['Meta Description'],
		seoTitle: fields['SEO Title'],
		mainHeading: fields['H1'],
	};
};

export default AttractionTrackerPage;
