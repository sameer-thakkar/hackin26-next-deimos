import React from 'react';

type Props = {
    path?: string;
    symbolID?: string;
    className?: string;
};

const EmbedSVG = ({ path, symbolID, ...otherProps }: Props) => (
	<svg {...otherProps} xmlns='http://www.w3.org/2000/svg'>
		{path && <use xlinkHref={`${path}#${symbolID}`} />}
	</svg>
);

export default EmbedSVG;
