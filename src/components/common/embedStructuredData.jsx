const EmbedStructuredData = ({
	id,
	scriptAsString,
	scriptSrc,
	scriptAsync,
	type,
}) => {
	const scriptAsyncText = scriptAsync ? 'async' : '';

	const innerHTMLObj = scriptAsString
		? {
				dangerouslySetInnerHTML: { __html: scriptAsString },
		  }
		: { dangerouslySetInnerHTML: null };

	let props = {
		id,
		type,
		...innerHTMLObj,
		scriptAsyncText,
		src: scriptSrc,
	};

	for (let prop in props) {
		if (
			props[prop] === null ||
			props[prop] === undefined ||
			props[prop] === ''
		) {
			delete props[prop];
		}
	}

	return props;
};

export default EmbedStructuredData;
