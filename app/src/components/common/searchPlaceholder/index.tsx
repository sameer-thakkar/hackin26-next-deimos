import { useEffect, useRef } from 'react';
import { useAtomValue } from 'jotai';

import { dictionaryAtom } from 'State/atoms/dictionary';

import TYPE_LABELS from 'Static/typography/labels';

import { container, placeholderItem, scrollingContainer } from './styles';

type SearchPlaceholderProps = {
	itemFontLabel: string;
};

const getTransformOffset = (itemFontLabel: string) => {
	switch (itemFontLabel) {
		case TYPE_LABELS.UI_LABEL_MEDIUM:
			return 20;
		case TYPE_LABELS.UI_LABEL_REGULAR:
			return 16;
		default:
			return 20;
	}
};

const SearchPlaceholder = ({ itemFontLabel }: SearchPlaceholderProps) => {
	const dictionary = useAtomValue(dictionaryAtom);

	const SEARCH_PLACEHOLDER_ITEMS = [
		dictionary.SEARCHBAR_TEXTS.EXPERIENCES_AND_CITIES,
		dictionary.SEARCHBAR_TEXTS.BURJ_KHALIFA,
		dictionary.SEARCHBAR_TEXTS.DUBAI,
		dictionary.SEARCHBAR_TEXTS.VATICAN_MUSEUMS,
		dictionary.SEARCHBAR_TEXTS.ROME,
		dictionary.SEARCHBAR_TEXTS.EIFFEl_TOWER,
		dictionary.SEARCHBAR_TEXTS.PARIS,
		dictionary.SEARCHBAR_TEXTS.EXPERIENCES_AND_CITIES,
	];

	const scrollingContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const list = scrollingContainerRef.current;
		if (!list) return;

		const transformOffset = getTransformOffset(itemFontLabel);
		let animationInterval: NodeJS.Timer | undefined,
			index = 0,
			lastTime = 0;

		const animateListItems = (time: number) => {
			const currentItem: HTMLSpanElement = list.children[
				index
			] as HTMLSpanElement;
			const nextItem: HTMLSpanElement = list.children[
				index + 1
			] as HTMLSpanElement;

			// animation runs after every 2s till the last list item
			if (!lastTime || time - lastTime >= 2000) {
				currentItem.style.opacity = '0';
				setTimeout(() => (nextItem.style.opacity = '1'), 250);

				const listStyles = window.getComputedStyle(list);
				const matrix = listStyles.transform;
				const currentTop = matrix.split(',')[5]; // translateY is the 6th value in the transform matrix

				list.style.transform = `translateY(${
					parseInt(currentTop) - transformOffset - 2
				}px)`;

				lastTime = time;
				index++;
			}

			animationInterval = setInterval(() => {
				if (index !== SEARCH_PLACEHOLDER_ITEMS.length - 1) {
					requestAnimationFrame(animateListItems);
				} else {
					clearInterval(animationInterval);
				}
			}, 2000);
		};

		requestAnimationFrame(animateListItems);

		() => {
			clearInterval(animationInterval);
		};
	}, []);

	return (
		<div className={container}>
			<span
				className={placeholderItem({
					typeLabel:
						itemFontLabel === TYPE_LABELS.UI_LABEL_REGULAR
							? 'regular'
							: 'medium',
				})}
				role={'presentation'}
				aria-hidden={'true'}
			>
				{dictionary.SEARCHBAR_TEXTS.SEARCH_FOR}{' '}
			</span>
			<div
				className={scrollingContainer}
				ref={scrollingContainerRef}
				role={'presentation'}
				aria-hidden={'true'}
			>
				{SEARCH_PLACEHOLDER_ITEMS.map((item, index) => (
					<span
						className={placeholderItem({
							typeLabel:
								itemFontLabel === TYPE_LABELS.UI_LABEL_REGULAR
									? 'regular'
									: 'medium',
						})}
						key={index}
					>
						{item}
					</span>
				))}
			</div>
		</div>
	);
};

export default SearchPlaceholder;
