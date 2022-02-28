import { PrismicClient } from '../../config/prismic-config';
import { PRISMIC_CUSTOM_TYPES, PRISMIC_LANG_MAP } from 'Constants/constants';

class Stack extends Array {
	peek() {
		return this[this.length - 1];
	}
}
const slicesSorter = (a, b) => {
	if (a.slices && b.slices) return 0;
	else if (a.slices) {
		return 1;
	} else if (b.slices) {
		return -1;
	}
};
const genClosingSlice = sliceType => ({
	slice_type: sliceType.replace(/___start$/, '___end'),
});
const getOpeningSlice = sliceType => ({
	slice_type: sliceType.replace(/___end$/, '___start'),
});
const isClosingSlice = sliceType => /___end/.exec(sliceType);

const isOpeningSlice = sliceType => /___start/.exec(sliceType);

const isStackEmpty = stack => stack.length === 0;

const isMatchingParentSlice = (currentSlice, sliceTracker) =>
	sliceTracker.indexOf(getOpeningSlice(currentSlice).slice_type) > -1;

/** Auto Closes Slices, we allow some "wrapper" (read more in groupSlice) slices to be left unclosed on prismic for convenience,
 *  these would need to be closed, for making grouping of slices easier.
 */
const autoClose = (slices, allowImmediateNesting) => {
	const allSlices = [];
	const sliceTracker = new Stack();
	slices.forEach(slice => {
		const thisSliceType = slice.slice_type;
		if (!isStackEmpty(sliceTracker) && !allowImmediateNesting) {
			const isSameSliceAsParent = thisSliceType === sliceTracker.peek();
			if (isSameSliceAsParent) {
				allSlices.push(genClosingSlice(sliceTracker.peek()));
				sliceTracker.pop();
			}
		}
		if (isClosingSlice(thisSliceType)) {
			if (
				thisSliceType ===
				genClosingSlice(sliceTracker.peek()).slice_type
			)
				/* if a immediate parent wrapper slice is closed (manually/self-closed), pop from tracker. */
				sliceTracker.pop();
			else {
				/* if a grand-parent wrapper slice is closed (manually/self-closed),
				loop through all open wrapper slices and close them before adding the self-closed slice. */
				while (
					!isStackEmpty(sliceTracker) &&
					isMatchingParentSlice(thisSliceType, sliceTracker) &&
					thisSliceType !==
						genClosingSlice(sliceTracker.peek()).slice_type
				) {
					allSlices.push(genClosingSlice(sliceTracker.peek()));
					sliceTracker.pop();
				}
				sliceTracker.pop();
			}
		}

		/* All Slices coming from Prismic are pushed in the exact same order after,
		after closing (if any) subsequent (grand)parents. */
		allSlices.push(slice);
		/* when a wrapper slice is encountered, add it to the tracker stack.
			so that it may be properly closed later on. */
		if (isOpeningSlice(thisSliceType)) {
			sliceTracker.push(thisSliceType);
		}
	});
	return allSlices;
};

/* Group Slice logic was introduced to circumvent limitation of Prismic for
	 not being able to have nested slices, we introduced named slices that act as a wrapper.
	 [ex:] tab_wrapper___start & tab_wrapper___end, any slice between these would be treated as
			 nested slices of tab_wrapper.
	 instead of having to deal with this wrapper logic at component level, this groupSlice method
	 transforms the prismic slice array into ideal slice object that a developer would expect
	 if prismic were to introduce nested slices.
		[continued ex:] tab_wrapper would be a new slice object with @slices property which includes
		an array of slices that were placed between tab_wrapper___start & tab_wrapper___end */
export const groupSlices = (slices, allowImmediateNesting = false) => {
	const groups: { slices: Array<any>; parent?: any } = { slices: [] };
	let ref = groups;
	const autoClosedSlices = autoClose(slices, allowImmediateNesting);
	autoClosedSlices.forEach(slice => {
		if (isOpeningSlice(slice.slice_type)) {
			ref.slices.push({
				slices: [],
				slice_type: slice.slice_type.replace(/___start$/, ''),
				primary: slice.primary,
				items: slice.items,
				parent: ref,
			});
			ref = ref.slices[ref.slices.length - 1];
		} else if (isClosingSlice(slice.slice_type)) {
			const temp = ref.parent;
			delete ref.parent;
			ref = temp;
			if (ref.parent) ref.slices = ref.slices.sort(slicesSorter);
		} else {
			ref.slices.push(slice);
		}
	});
	return groups.slices;
};

export const stringIdfy = string => {
	return string.trim().replace(/\s/g, '-').toLowerCase();
};

export const extractH2AsAccordionFromRichText = slice => {
	let slices = [];
	const blockCount = slice.items.length;
	slice.items.forEach((block, i) => {
		const currentSliceStartIndex = slices.length;
		const remainingText = block.text.reduce((acc, textLine) => {
			const isBeforeSlicesContent = slices.length === 0;
			const isH2 = textLine.type === 'heading2';
			const hasContent = textLine?.text?.length > 0;
			if (isBeforeSlicesContent && !isH2 && hasContent) {
				return [...acc, textLine];
			}
			if (isH2) {
				slices.push({
					slice_type: 'accordion_row',
					primary: {
						heading: [textLine],
					},
					items: new Array(blockCount)
						.fill(null)
						.map(() => ({ text: new Array() })),
				});
			} else {
				slices[slices.length - 1].items[i].text.push(textLine);
			}
			return acc;
		}, []);
		if (remainingText?.length) {
			const beforeContentSlice = {
				slice_type: 'rich_text',
				items: [{ text: remainingText }],
				primary: {
					renderH2AsAccordion: false,
				},
			};

			slices.splice(currentSliceStartIndex, 0, beforeContentSlice);
		}
	});
	return slices;
};

export const convertRichTextToAccordion = (slice, fallbackHeading) => {
	return {
		slice_type: 'accordion_row',
		primary: {
			heading: [
				{
					type: 'heading2',
					text: fallbackHeading,
					spans: [],
				},
			],
		},
		items: slice.items,
	};
};

/*
	UUID - `identifier-id-cityID`
	City Page - `city-LONDON`
	Category Page(City) - `ca-1-666`
	Sub Category Page(City) - `sc-1001-666`
	Category Page(Global) - `glca-1`
	Sub Category Page(Global) - `glsc-1001`
	Collection Page - `c-189`
 */
export const getPrismicSlicesForEntity = async ({ id, lang, req }) =>
	(await PrismicClient(req)
		.getByUID(PRISMIC_CUSTOM_TYPES.HO_CATEGORY_CONTENT, id, {
			lang: PRISMIC_LANG_MAP[lang || 'en'] || PRISMIC_LANG_MAP.en,
		})
		.then(async prismicDoc => {
			if (!prismicDoc) return;
			const { data: categoryBody } = prismicDoc;
			if (categoryBody && categoryBody.content_framework.id) {
				const {
					meta_description_override: metaDescriptionOverride,
					meta_title_override: metaTitleOverride,
					category_heading_override: entityHeadingOverride,
					category_subtext_override: entitySubtextOverride,
					lfc_suffix_override: lfcSuffixOverride,
					use_accordion_as_faq_schema: wrapInFAQSchema,
				} = categoryBody;
				const contentFramework = await PrismicClient(req).getByID(
					categoryBody.content_framework.id,
				);
				let slices;
				if (contentFramework) {
					const {
						data: { body: cfBody },
					} = contentFramework;
					slices = groupSlices(cfBody);
				}
				return {
					slices,
					metaDescriptionOverride,
					metaTitleOverride,
					entityHeadingOverride,
					entitySubtextOverride,
					lfcSuffixOverride,
					wrapInFAQSchema,
				};
			}
		})
		.catch(() => {
			return {};
		})) || {};

export const getSafetyData = ({ state }) => {
	return state?.['prismicStore']?.[PRISMIC_CUSTOM_TYPES.SAFETY_BANNER];
};

export const getRegionalSafetyDescription = ({
	state,
	cityCode,
	countryCode,
}) => {
	const options = getSafetyData({ state })?.safetyBannerOptions;
	if (!options) return null;

	return options.find(opt => {
		const [_countryDisplayName, optCountryCode] =
			opt.country?.split?.('-') || [];
		const isOptCurrentCity = opt.city?.cityCode === cityCode;
		const isOptCurrentCountry = optCountryCode === countryCode;

		return (
			(isOptCurrentCity && isOptCurrentCountry) ||
			(!opt.city && isOptCurrentCountry)
		);
	});
};
