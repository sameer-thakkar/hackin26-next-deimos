import React, { useEffect } from 'react';

const useExtractStringFromHTML = (html: string) => {
	const [extractedString, setExtractedString] = React.useState<string | null>(
		'',
	);

	useEffect(() => {
		const parser = new DOMParser();
		const document = parser.parseFromString(html, 'text/html');

		setExtractedString(document.documentElement.textContent);
	}, [html]);

	return extractedString;
};

export default useExtractStringFromHTML;
