import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import FeedbackForm from 'Components/common/feedback/feedback';

const Feedback = () => {
	return <FeedbackForm />;
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['FEEDBACK'],
});

export default Feedback;
