'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';

import { initializeCoralogixRum } from 'Utils/coralogix/log';

const Analytics = dynamic(() => import('app/src/components/common/analytics'), {
	ssr: false,
});

type TProps = {
	host: string;
};

const ClientSdks = ({ host }: TProps) => {
	useEffect(() => {
		initializeCoralogixRum();
	}, []);

	return (
		<>
			<Analytics host={host} />
		</>
	);
};

export default ClientSdks;
