import { EN as AquaEnglish } from '@headout/aqua/src/constants/labels/english';

import { EN as DeimosEnglish } from 'Static/labels/english';

// mock translations
const replaceDynamicNumberContent = ({
	string,
	number,
	currentIndex,
}: {
	string: string;
	number: number;
	currentIndex: number;
}) => string.replaceAll(`{${currentIndex}}`, String(number));

jest.mock('Constants/strings', () => ({
	strings: {
		formatString: (string: string, ...number: number[]) =>
			number.reduce(
				(acc, currentNumber, idx) =>
					replaceDynamicNumberContent({
						string: String(acc),
						number: currentNumber,
						currentIndex: idx,
					}),
				string,
			),
		setConteent: () => {},
		...AquaEnglish,
		...DeimosEnglish,
	},
}));
