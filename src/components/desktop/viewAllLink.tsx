import React from 'react';

import LinkCTA from 'Components/common/linkCTA';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

type OwnProps = {
	to?: string;
	target?: string;
	href?: string;
	text?: string;
	onClick?: () => void;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof ViewAllLink.defaultProps;

// @ts-expect-error TS(7022): 'ViewAllLink' implicitly has type 'any' because it... Remove this comment to see the full error message
const ViewAllLink = ({ to, target, text, onClick }: Props) => {
	const intl = useIntlAdapter();
	return (
		<LinkCTA
			as='anchor'
			prefetch={false}
			href={to}
			rel='noopener noreferrer'
			target={target ?? to}
			text={text || intl.t('CMN_SEE_ALL')}
			data-testid='view-all-link-cta'
			onClick={onClick}
		/>
	);
};

ViewAllLink.defaultProps = {
	target: '_blank',
};

export default ViewAllLink;
