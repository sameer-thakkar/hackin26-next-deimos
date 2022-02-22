export const getFirstName = fullName => {
	if (!fullName) return '';

	const name = fullName.trim();
	if (name && name.indexOf(' ') > -1) {
		return name.slice(0, name.indexOf(' '));
	}

	return name;
};

export const getFirstLastName = fullName => {
	if (fullName) {
		return {
			firstName: fullName.split(' ').slice(0, 1).join(' '),
			lastName: fullName.split(' ').slice(1).join(' '),
		};
	}
	return {
		firstName: '',
		lastName: '',
	};
};

export const capitalizeFirstLetter = str => {
	if (str) {
		return str
			.split(' ')
			.map(word => {
				const wordAsSmall = word.toLowerCase();
				return wordAsSmall
					? `${wordAsSmall[0].toUpperCase()}${wordAsSmall.slice(1)}`
					: '';
			})
			.join(' ');
	}
	return '';
};

export const capitalizeOnlyFirstLetter = s =>
	s?.[0].toUpperCase() + s.slice(1) || '';

export const startsWith = (str, prefixes) => {
	if (str) {
		for (const prefix of prefixes) {
			if (str.startsWith(prefix)) return true;
		}
	}

	return false;
};

export const stripNonIntegers = value => {
	return value.replace(/[^0-9]/g, '');
};

export const replaceNotAlphaNumbericWithHyphen = text => {
	// replace non alpha numberic characters with space, then trim, then replace multiple spaces with one hyphen.
	return text
		.replace(/[^a-z0-9]/gi, ' ')
		.trim()
		.replace(/\s\s+/g, ' ')
		.replace(/\s/g, '-');
};

export const truncateToWord = (str, maxLength) => {
	// trim the string to the maximum length
	let trimmedString = str?.substr(0, maxLength);

	// re-trim if we are in the middle of a word
	if (trimmedString && trimmedString !== str) {
		trimmedString = trimmedString
			.substr(0, trimmedString.lastIndexOf(' '))
			.concat('...');
	}

	return trimmedString;
};

export const joinWithDot = (...params) => {
	return params.join('.');
};

export const getArrayFromString = arrayAsString => {
	if (!arrayAsString || !(typeof arrayAsString === 'string')) return [];
	return arrayAsString.split(',').filter(s => s);
};

export const stripUnnecessaryDecimals = string => {
	return string.replace(/\.0+$/, '');
};

export const replaceDotByComma = string => string.replace(/\./, ',');

export const joinScripts = scripts =>
	scripts.reduce((script, allScripts) => `${allScripts} \n ${script}`, '');

export const joinStyles = scripts =>
	scripts.reduce((script, allScripts) => `${allScripts} \n ${script}`, '');

export const isAlphabeticString = str => /^[a-z]*$/gi.test(str);
