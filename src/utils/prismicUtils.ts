import fetch from 'Utils/fetchWrapper';

import {
	LOG_CATEGORIES,
	LOG_LEVELS,
	PRISMIC_CUSTOM_TYPES,
	PRISMIC_LOCALE_MAP,
} from 'Constants/constants';

import { PrismicClient } from '../../config/prismic-config';

import { sendCoralogixLog } from './coralogix/log';
import { isWhitelabel } from './hostUtils';

class Stack extends Array {
	peek() {
		return this[this.length - 1];
	}
}
const slicesSorter = (a: any, b: any) => {
	if (a.slices && b.slices) return 0;
	else if (a.slices) {
		return 1;
	} else if (b.slices) {
		return -1;
	}
};
const genClosingSlice = (sliceType: any) => ({
	slice_type: sliceType.replace(/___start$/, '___end'),
});
const getOpeningSlice = (sliceType: any) => ({
	slice_type: sliceType.replace(/___end$/, '___start'),
});
const isClosingSlice = (sliceType: any) => /___end/.exec(sliceType);

const isOpeningSlice = (sliceType: any) => /___start/.exec(sliceType);

const isStackEmpty = (stack: any) => stack.length === 0;

const isMatchingParentSlice = (currentSlice: any, sliceTracker: any) =>
	sliceTracker.indexOf(getOpeningSlice(currentSlice).slice_type) > -1;

/** Auto Closes Slices, we allow some "wrapper" (read more in groupSlice) slices to be left unclosed on prismic for convenience,
 *  these would need to be closed, for making grouping of slices easier.
 */
const autoClose = (slices: any, allowImmediateNesting: any) => {
	// @ts-expect-error TS(7034): Variable 'allSlices' implicitly has type 'any[]' i... Remove this comment to see the full error message
	const allSlices = [];
	const sliceTracker = new Stack();
	slices.forEach((slice: any) => {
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
	// @ts-expect-error TS(7005): Variable 'allSlices' implicitly has an 'any[]' typ... Remove this comment to see the full error message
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
// @ts-expect-error TS(7006): Parameter 'slices' implicitly has an 'any' type.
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
			// @ts-expect-error TS(2345): Argument of type '(a: any, b: any) => 1 | -1 | 0 |... Remove this comment to see the full error message
			if (ref.parent) ref.slices = ref.slices.sort(slicesSorter);
		} else {
			ref.slices.push(slice);
		}
	});

	return groups.slices;
};

export const stringIdfy = (string: any) => {
	return string.trim().replace(/\s/g, '-').toLowerCase();
};

export const extractH2AsAccordionFromRichText = (slice: any) => {
	// @ts-expect-error TS(7034): Variable 'slices' implicitly has type 'any[]' in s... Remove this comment to see the full error message
	let slices = [];
	const blockCount = slice.items.length;
	slice.items.forEach((block: any, i: any) => {
		const currentSliceStartIndex = slices.length;
		const remainingText = block.text.reduce((acc: any, textLine: any) => {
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
				// @ts-expect-error TS(7005): Variable 'slices' implicitly has an 'any[]' type.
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

			// @ts-expect-error TS(7005): Variable 'slices' implicitly has an 'any[]' type.
			slices.splice(currentSliceStartIndex, 0, beforeContentSlice);
		}
	});
	// @ts-expect-error TS(7005): Variable 'slices' implicitly has an 'any[]' type.
	return slices;
};

export const convertRichTextToAccordion = (
	slice: any,
	fallbackHeading: any,
) => {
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

type SlicesData = {
	slices?: Array<any>;
	metaDescriptionOverride?: string;
	metaTitleOverride?: string;
	entityHeadingOverride?: string;
	entitySubtextOverride?: string;
	lfcSuffixOverride?: string;
	wrapInFAQSchema?: boolean;
	id?: string;
	error?: any;
};

/*
	UUID - `identifier-id-cityID`
	City Page - `city-london`
	Category Page(City) - `ca-1-666`
	Sub Category Page(City) - `sc-1001-666`
	Category Page(Global) - `glca-1`
	Sub Category Page(Global) - `glsc-1001`
	Collection Page - `c-189`
 */
export const getPrismicSlicesForEntity = async ({
	id,
	lang,
	req,
}: {
	id: string;
	lang: string;
	req: any;
}): Promise<SlicesData> => {
	try {
		const client = PrismicClient(req);
		const lowerId = id?.toLowerCase();
		const prismicLang =
			PRISMIC_LOCALE_MAP[
				(lang as keyof typeof PRISMIC_LOCALE_MAP) || 'en'
			] || PRISMIC_LOCALE_MAP.en;

		// Use getAllByUIDs to query by UID
		// Note: Prismic API intentionally matches historical slugs (e.g. 'untitled-document') to support redirects.
		// We filter the results to find the exact UID match, avoiding false positives.
		const response = await client.getAllByUIDs(
			PRISMIC_CUSTOM_TYPES.HO_CATEGORY_CONTENT,
			[lowerId],
			{
				lang: prismicLang,
			},
		);

		// Find the document that exactly matches the requested UID
		const prismicDoc = response?.find(
			(doc: any) => doc.uid?.toLowerCase() === lowerId,
		);

		if (!prismicDoc) {
			// Added log for datadog tracking
			// eslint-disable-next-line no-console
			console.error(
				`[Prismic] Document not found for UID: ${lowerId} (lang: ${lang})`,
			);
			return {};
		}

		// @ts-ignore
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
			const contentFramework = await client.getByID(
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
				id,
			};
		}

		return {};
	} catch (error: any) {
		return { error };
	}
};

export const getPrismicSlicesFromApi = async ({
	uid,
	lang,
	bypassCache = '',
	host,
}: {
	uid: string;
	lang: string;
	bypassCache?: string;
	host: string;
}): Promise<SlicesData> => {
	try {
		// Use domain only if it's a whitelabel host, otherwise use relative path
		const domain = process.env.NEXT_PUBLIC_BASE_URL;
		const isWhitelabelHost = isWhitelabel({ host });
		const baseUrl = isWhitelabelHost && domain ? domain : '';
		const bypassCache̦Param = bypassCache ? '?bypassCache=true' : '';
		const endPoint = `${baseUrl}/feapi/prismic/${uid}/${lang}/${bypassCache̦Param}`;

		const response = await fetch(endPoint);
		const slices = await response.json();

		return slices;
	} catch (error) {
		sendCoralogixLog({
			title: `Error fetching Prismic Slices`,
			severity: LOG_LEVELS.ERROR as any,
			methodName: 'ErrorPage.getInitialProps',
			metaData: error,
			category: LOG_CATEGORIES.API_ERROR,
		});
		return {};
	}
};
