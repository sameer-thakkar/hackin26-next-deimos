import { strings } from 'Constants/strings';

export const getHeadingParts = (splitWord: string) => {
	const text = strings.REVIEWS_SECTION.GLOBAL_SECTION_HEADING;
	const splitIndex = text.indexOf(splitWord) + splitWord.length;
	return [text.slice(0, splitIndex), text.slice(splitIndex).trimStart()];
};
