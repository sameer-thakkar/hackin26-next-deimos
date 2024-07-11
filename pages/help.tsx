import React from 'react';
import dynamic from 'next/dynamic';

const HelpScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.HelpScreen),
);

const Help: React.FC<React.PropsWithChildren<Record<string, any>>> = () => {
	return <HelpScreen />;
};

export default Help;
