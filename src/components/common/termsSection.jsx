import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { Link, TextBlock as Text } from '@headout/aer';
import { getPrivacyPolicyLink, getTermsLink } from 'Utils/hostUtils';

const TermsSection = ({ host }) => (
	<Text size='1.5' tailwind='mt-3'>
		{strings.PMPCMN_TERMS_1}
		<Link prefetch={false} size='1.5' href={getTermsLink({ host })} target='_blank'>
			{strings.PMPCMN_TERMS_2}
		</Link>{' '}
		{strings.PMPCMN_TERMS_3}{' '}
		<Link prefetch={false} size='1.5' href={getPrivacyPolicyLink({ host })} target='_blank'>
			{strings.PMPCMN_TERMS_4}
		</Link>
	</Text>
);

TermsSection.propTypes = {
	host: PropTypes.string.isRequired,
};

export default TermsSection;
