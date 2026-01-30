import React from 'react';
import dynamic from 'next/dynamic';

import withPageError from 'HOC/withPageError';

import { SignInBanner } from 'Components/common/helpPage/signInBanner';

const HelpScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.HelpScreen),
);

const Help = () => {
	return (
		<>
			<SignInBanner />
			<HelpScreen serviceName='Deimos' />
		</>
	);
};

export default withPageError(Help);
