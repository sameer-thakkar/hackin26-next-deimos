import React, { PropsWithChildren } from 'react';

const LazyComponent = ({
	children,
	id,
}: PropsWithChildren<{ id?: string }>) => {
	return <div id={id}>{children}</div>;
};

export default LazyComponent;
